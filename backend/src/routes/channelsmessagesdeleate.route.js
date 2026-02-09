// backend/src/routes/channelMessageDelete.route.js
import express from "express";
import { protectRoute } from "../../middlewear/auth.middleware.js";
import ChannelMessage from "../models/ChannelMessage.js";
import Channel from "../models/Channel.js";
import Membership from "../models/Membership.js";

const router = express.Router();

// DELETE /messages/:id
router.delete("/messages/:id", protectRoute, async (req, res) => {
  try {
    const msg = await ChannelMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ code: "NOT_FOUND" });

    // author can delete own
    if (String(msg.authorId) === String(req.user._id)) {
      msg.deletedAt = new Date();
      await msg.save();
      return res.status(204).send();
    }

    const channel = await Channel.findById(msg.channelId);
    if (!channel) return res.status(404).json({ code: "NOT_FOUND" });

    const membership = await Membership.findOne({ serverId: channel.serverId, userId: req.user._id });
    if (!membership) return res.status(403).json({ code: "FORBIDDEN" });
    if (!["ADMIN", "OWNER"].includes(membership.role)) return res.status(403).json({ code: "FORBIDDEN" });

    msg.deletedAt = new Date();
    await msg.save();
    return res.status(204).send();
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;