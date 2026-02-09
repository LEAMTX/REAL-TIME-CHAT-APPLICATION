// backend/src/routes/serverSingle.route.js
import express from "express";
import { protectRoute } from "../../middlewear/auth.middleware.js";
import { requireServerRole } from "../../middlewear/role.middleware.js";
import Server from "../models/server.js";

const router = express.Router();

// GET /server/:id
router.get("/:id", protectRoute, requireServerRole("MEMBER"), async (req, res) => {
  try {
    const server = await Server.findById(req.params.id);
    if (!server) return res.status(404).json({ code: "NOT_FOUND" });
    return res.json(server);
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;