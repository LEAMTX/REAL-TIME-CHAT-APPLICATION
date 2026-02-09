import mongoose from "mongoose";

const inviteSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    serverId: { type: mongoose.Schema.Types.ObjectId, ref: "Server", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, default: null },
    maxUses: { type: Number, default: 0 }, // 0 = illimité
    usesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Invite", inviteSchema);