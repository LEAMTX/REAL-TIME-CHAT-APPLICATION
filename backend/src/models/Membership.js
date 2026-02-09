import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    serverId: { type: mongoose.Schema.Types.ObjectId, ref: "Server", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["OWNER", "ADMIN", "MEMBER"], default: "MEMBER" },
  },
  { timestamps: true }
);

membershipSchema.index({ serverId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Membership", membershipSchema);