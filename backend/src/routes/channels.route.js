// backend/src/routes/channels.route.js
import express from "express";
import { protectRoute } from "../../middlewear/auth.middleware.js";
import Membership from "../models/Membership.js";
import Channel from "../models/Channel.js";

const router = express.Router();

async function requireChannelRole(channelId, userId, minRole) {
  const channel = await Channel.findById(channelId);
  if (!channel) return { error: { status: 404, code: "NOT_FOUND", message: "Channel not found" } };

  const membership = await Membership.findOne({ serverId: channel.serverId, userId });
  if (!membership) return { error: { status: 403, code: "FORBIDDEN", message: "Not a member" } };

  const RANK = { MEMBER: 1, ADMIN: 2, OWNER: 3 };
  if (RANK[membership.role] < RANK[minRole]) {
    return { error: { status: 403, code: "FORBIDDEN", message: "Insufficient role" } };
  }

  return { channel, membership };
}

// GET /servers/:serverId/channels
router.get("/servers/:serverId/channels", protectRoute, async (req, res) => {
  try {
    const membership = await Membership.findOne({ serverId: req.params.serverId, userId: req.user._id });
    if (!membership) return res.status(403).json({ code: "FORBIDDEN" });

    const channels = await Channel.find({ serverId: req.params.serverId }).sort({ createdAt: 1 });
    return res.json(channels);
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /servers/:serverId/channels (ADMIN+)
router.post("/servers/:serverId/channels", protectRoute, async (req, res) => {
  try {
    const membership = await Membership.findOne({ serverId: req.params.serverId, userId: req.user._id });
    if (!membership) return res.status(403).json({ code: "FORBIDDEN" });
    if (!["ADMIN", "OWNER"].includes(membership.role)) return res.status(403).json({ code: "FORBIDDEN" });

    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ code: "VALIDATION", message: "name required" });

    const channel = await Channel.create({ serverId: req.params.serverId, name: name.trim() });
    return res.status(201).json(channel);
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /channels/:id
router.get("/channels/:id", protectRoute, async (req, res) => {
  try {
    const { error, channel } = await requireChannelRole(req.params.id, req.user._id, "MEMBER");
    if (error) return res.status(error.status).json({ code: error.code, message: error.message });
    return res.json(channel);
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /channels/:id (ADMIN+)
router.put("/channels/:id", protectRoute, async (req, res) => {
  try {
    const { error, channel } = await requireChannelRole(req.params.id, req.user._id, "ADMIN");
    if (error) return res.status(error.status).json({ code: error.code, message: error.message });

    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ code: "VALIDATION", message: "name required" });

    channel.name = name.trim();
    await channel.save();
    return res.json(channel);
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /channels/:id (ADMIN+)
router.delete("/channels/:id", protectRoute, async (req, res) => {
  try {
    const { error, channel } = await requireChannelRole(req.params.id, req.user._id, "ADMIN");
    if (error) return res.status(error.status).json({ code: error.code, message: error.message });

    await Channel.deleteOne({ _id: channel._id });
    return res.status(204).send();
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;