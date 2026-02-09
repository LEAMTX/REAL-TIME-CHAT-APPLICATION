
import Membership from "../src/models/Membership.js";

const RANK = { MEMBER: 1, ADMIN: 2, OWNER: 3 };

export const requireServerRole = (minRole = "MEMBER") => {
  return async (req, res, next) => {
    try {
      const serverId = req.params.id || req.params.serverId;
      if (!serverId) {
        return res.status(400).json({ code: "VALIDATION", message: "serverId missing" });
      }

      const membership = await Membership.findOne({ serverId, userId: req.user._id });
      if (!membership) {
        return res.status(403).json({ code: "FORBIDDEN", message: "Not a member of this server" });
      }

      if (RANK[membership.role] < RANK[minRole]) {
        return res.status(403).json({ code: "FORBIDDEN", message: "Insufficient role" });
      }

      req.membership = membership;
      next();
    } catch (e) {
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};