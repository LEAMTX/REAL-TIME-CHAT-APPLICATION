import express from "express";
import Invite from "../models/Invite.js";
import Server from "../models/server.js";
import Membership from "../models/Membership.js";
import { protectRoute } from "../../middlewear/auth.middleware.js";

const router = express.Router();

// GET /api/invites/:code => infos serveur
router.get("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    const invite = await Invite.findOne({ code }).lean();
    if (!invite) return res.status(404).json({ code: "NOT_FOUND", message: "invalid invite" });

    if (invite.expiresAt && invite.expiresAt < new Date()) {
      return res.status(410).json({ code: "GONE", message: "invite expired" });
    }

    const server = await Server.findById(invite.serverId).lean();
    if (!server) return res.status(404).json({ code: "NOT_FOUND", message: "server not found" });

    return res.json({
      code: invite.code,
      serverId: invite.serverId,
      serverName: server.name,
      expiresAt: invite.expiresAt,
      maxUses: invite.maxUses,
      usesCount: invite.usesCount,
    });
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /api/invites/:code/join => rejoint par code
router.post("/:code/join", protectRoute, async (req, res) => {
  try {
    const { code } = req.params;

    const invite = await Invite.findOne({ code });
    if (!invite) return res.status(404).json({ code: "NOT_FOUND", message: "invalid invite" });

    if (invite.expiresAt && invite.expiresAt < new Date()) {
      return res.status(410).json({ code: "GONE", message: "invite expired" });
    }

    const existing = await Membership.findOne({
      serverId: invite.serverId,
      userId: req.user._id,
    }).lean();

    if (existing) {
      return res.json({ ok: true, serverId: invite.serverId, alreadyMember: true });
    }

    if (invite.maxUses > 0 && invite.usesCount >= invite.maxUses) {
      return res.status(409).json({ code: "CONFLICT", message: "invite max uses reached" });
    }

    await Membership.create({
      serverId: invite.serverId,
      userId: req.user._id,
      role: "MEMBER",
    });

    invite.usesCount += 1;
    await invite.save();

    return res.json({ ok: true, serverId: invite.serverId, alreadyMember: false });
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;