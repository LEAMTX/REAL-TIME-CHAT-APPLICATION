import mongoose from "mongoose";

const channelMessageSchema = new mongoose.Schema(
  {
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: "Channel", required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, trim: true, maxlength: 2000, default: "" },
    imageUrl: { type: String, default: "" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

channelMessageSchema.index({ channelId: 1, createdAt: -1 });

export default mongoose.model("ChannelMessage", channelMessageSchema);