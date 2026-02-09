// backend/src/routes/channelMessages.route.js
import express from "express";
import { protectRoute } from "../../middlewear/auth.middleware.js";
import Membership from "../models/Membership.js";
import Channel from "../models/Channel.js";
import ChannelMessage from "../models/ChannelMessage.js";

const router = express.Router();

// GET /channels/:id/messages
router.get("/channels/:id/messages", protectRoute, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);
    if (!channel) return res.status(404).json({ code: "NOT_FOUND" });

    const m = await Membership.findOne({ serverId: channel.serverId, userId: req.user._id });
    if (!m) return res.status(403).json({ code: "FORBIDDEN" });

    const limit = Math.min(Number(req.query.limit ?? 50), 200);
    const items = await ChannelMessage.find({ channelId: channel._id, deletedAt: null })
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.json({ messages: items.reverse() });
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

// POST /channels/:id/messages
router.post("/channels/:id/messages", protectRoute, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);
    if (!channel) return res.status(404).json({ code: "NOT_FOUND" });

    const m = await Membership.findOne({ serverId: channel.serverId, userId: req.user._id });
    if (!m) return res.status(403).json({ code: "FORBIDDEN" });

    const content = (req.body?.content ?? "").trim();
    const imageUrl = req.body?.imageUrl ?? "";

    if (!content && !imageUrl) {
      return res.status(400).json({ code: "VALIDATION", message: "content or imageUrl required" });
    }

    const msg = await ChannelMessage.create({
      channelId: channel._id,
      authorId: req.user._id,
      content,
      imageUrl,
    });

    return res.status(201).json(msg);
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;