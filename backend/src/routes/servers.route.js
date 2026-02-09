// backend/src/routes/servers.route.js
import express from "express";
import crypto from "crypto";

import { protectRoute } from "../../middlewear/auth.middleware.js";
import { requireServerRole } from "../../middlewear/role.middleware.js";

import Server from "../models/server.js";
import Membership from "../models/Membership.js";
import Channel from "../models/Channel.js";
import Invite from "../models/Invite.js";

const router = express.Router();


router.post("/", protectRoute, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ code: "VALIDATION", message: "name required" });
    }

    const server = await Server.create({
      name: name.trim(),
      ownerId: req.user._id,
    });

    await Membership.create({
      serverId: server._id,
      userId: req.user._id,
      role: "OWNER",
    });

    const general = await Channel.create({
      serverId: server._id,
      name: "general",
    });

    return res.status(201).json({
      server,
      defaultChannelId: general._id,
    });
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


router.get("/", protectRoute, async (req, res) => {
  try {
    const memberships = await Membership.find({ userId: req.user._id });
    const serverIds = memberships.map((m) => m.serverId);

    const servers = await Server.find({ _id: { $in: serverIds } }).sort({ createdAt: -1 });

    return res.json({ servers, memberships });
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


router.put("/:id", protectRoute, requireServerRole("OWNER"), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ code: "VALIDATION", message: "name required" });
    }

    const server = await Server.findByIdAndUpdate(
      req.params.id,
      { name: name.trim() },
      { new: true }
    );

    if (!server) return res.status(404).json({ code: "NOT_FOUND" });

    return res.json(server);
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


router.delete("/:id", protectRoute, requireServerRole("OWNER"), async (req, res) => {
  try {
    const serverId = req.params.id;

    await Promise.all([
      Server.deleteOne({ _id: serverId }),
      Membership.deleteMany({ serverId }),
      Channel.deleteMany({ serverId }),
      Invite.deleteMany({ serverId }),
    ]);

    return res.status(204).send();
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


router.post("/:id/join", protectRoute, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ code: "VALIDATION", message: "code required" });

    const invite = await Invite.findOne({ code, serverId: req.params.id });
    if (!invite) return res.status(404).json({ code: "NOT_FOUND", message: "invalid invite" });

    if (invite.expiresAt && invite.expiresAt < new Date()) {
      return res.status(410).json({ code: "GONE", message: "invite expired" });
    }
    if (invite.maxUses > 0 && invite.usesCount >= invite.maxUses) {
      return res.status(409).json({ code: "CONFLICT", message: "invite max uses reached" });
    }

    await Membership.updateOne(
      { serverId: req.params.id, userId: req.user._id },
      { $setOnInsert: { role: "MEMBER" } },
      { upsert: true }
    );

    invite.usesCount += 1;
    await invite.save();

    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id/leave", protectRoute, requireServerRole("MEMBER"), async (req, res) => {
  try {
    if (req.membership.role === "OWNER") {
      return res.status(409).json({ code: "CONFLICT", message: "Owner cannot leave own server" });
    }

    await Membership.deleteOne({ serverId: req.params.id, userId: req.user._id });
    return res.status(204).send();
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


router.get("/:id/members", protectRoute, requireServerRole("MEMBER"), async (req, res) => {
  try {
    const members = await Membership.find({ serverId: req.params.id })
      .populate("userId", "fullName profilePic")
      .select("role userId createdAt");

    return res.json({ members });
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


// router.put("/:id/members/:userId", protectRoute, requireServerRole("OWNER"), async (req, res) => {
//   try {
//     const { role } = req.body;
//     if (!["ADMIN", "MEMBER"].includes(role)) {
//       return res.status(400).json({ code: "VALIDATION", message: "role must be ADMIN or MEMBER" });
//     }

//     const target = await Membership.findOne({
//       serverId: req.params.id,
//       userId: req.params.userId,
//     });

//     if (!target) return res.status(404).json({ code: "NOT_FOUND" });
//     if (target.role === "OWNER") {
//       return res.status(409).json({ code: "CONFLICT", message: "Cannot edit owner role" });
//     }

//     target.role = role;
//     await target.save();

//     return res.json({ ok: true });
//   } catch (e) {
//     return res.status(500).json({ message: "Internal server error" });
//   }
// });
// PUT /servers/:id/members/:userId
router.put("/:id/members/:userId", protectRoute, requireServerRole("OWNER"), async (req, res) => {
  try {
    const { role } = req.body;

    // OWNER peut donner ADMIN ou MEMBER (pas OWNER via cette route)
    if (!["ADMIN", "MEMBER"].includes(role)) {
      return res.status(400).json({ code: "VALIDATION", message: "role must be ADMIN or MEMBER" });
    }

    const target = await Membership.findOne({
      serverId: req.params.id,
      userId: req.params.userId,
    });

    if (!target) return res.status(404).json({ code: "NOT_FOUND", message: "member not found" });

    // sécurité: on ne modifie jamais le owner via cette route
    if (target.role === "OWNER") {
      return res.status(409).json({ code: "CONFLICT", message: "Cannot edit owner role here" });
    }

    target.role = role;
    await target.save();

    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/:id/invites", protectRoute, requireServerRole("ADMIN"), async (req, res) => {
  try {
    const code = crypto.randomUUID().slice(0, 8);

    const invite = await Invite.create({
      code,
      serverId: req.params.id,
      createdBy: req.user._id,
      expiresAt: req.body?.expiresAt ?? null,
      maxUses: req.body?.maxUses ?? 0,
      usesCount: 0,
    });

    return res.status(201).json(invite);
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
  
});
// POST /servers/:id/transfer-ownership
router.post("/:id/transfer-ownership", protectRoute, requireServerRole("OWNER"), async (req, res) => {
  try {
    const { newOwnerId } = req.body;
    if (!newOwnerId) {
      return res.status(400).json({ code: "VALIDATION", message: "newOwnerId required" });
    }

    const serverId = req.params.id;

    // Le nouveau owner doit déjà être membre du serveur (ou on peut choisir de l’ajouter)
    const target = await Membership.findOne({ serverId, userId: newOwnerId });
    if (!target) {
      return res.status(404).json({ code: "NOT_FOUND", message: "target is not a member" });
    }

    // Déjà owner ?
    if (String(target.userId) === String(req.user._id)) {
      return res.status(409).json({ code: "CONFLICT", message: "Already owner" });
    }

    // 1) ancien owner -> ADMIN 
    // 2) nouveau -> OWNER
    await Promise.all([
      Membership.updateOne(
        { serverId, userId: req.user._id, role: "OWNER" },
        { $set: { role: "ADMIN" } }
      ),
      Membership.updateOne(
        { serverId, userId: newOwnerId },
        { $set: { role: "OWNER" } }
      ),
    ]);

    
    await Server.updateOne({ _id: serverId }, { $set: { ownerId: newOwnerId } });

    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
