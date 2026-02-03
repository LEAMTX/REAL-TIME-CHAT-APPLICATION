import express from "express";
import {
  getAllContacts,
  sendMessage,
  getMessagesByUserId,
  getChatPartners,
  
} from "../controller/message.controller.js";
import { protectRoute } from "../../middlewear/auth.middleware.js";
import { arcjetProtection } from "../../middlewear/arcjet.middleware.js";
//getChatPartners,
//   getMessagesByUserId,
//   sendMessage,
const router = express.Router();

// the middlewares execute in order - so requests get rate-limited first, then authenticated.
// this is actually more efficient since unauthenticated requests get blocked by rate limiting before hitting the auth middleware.
router.use(arcjetProtection, protectRoute);

router.get("/contacts", getAllContacts); //fetch all the users without ourself
router.get("/chats",getChatPartners); // give me all the messages beetween me and the other user
router.get("/:id", getMessagesByUserId); //dynamic value, pass user id to this end point and pass all the message beetween me and a user(id)
router.post("/send/:id", sendMessage); //send message and the user we want to send a message ( user receiver id)

export default router;