import express from "express";
import { ENV } from "./lib/env.js";
import cookieParser from "cookie-parser";
import path from "path";
import cors from "cors";
import http from "http";

import { connectDB } from "./lib/db.js";
import { setupSocket } from "./realtime/socket.js";

import authRoutes from "./routes/auth.routes.js";
import serversRoutes from "./routes/servers.route.js";
import serverSingleRoutes from "./routes/serveurSingle.route.js";
import channelsRoutes from "./routes/channels.route.js";
import channelMessagesRoutes from "./routes/channelsmessages.route.js";
import channelMessageDeleteRoutes from "./routes/channelsmessagesdeleate.route.js";
import messageRoutes from "./routes/message.route.js";
import invitesRoutes from "./routes/invites.route.js";

console.log("MONGODB_URI =", ENV.MONGODB_URI);

const app = express();
const __dirname = path.resolve();
const PORT = ENV.PORT || 3000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(
  cors({
    origin: [ENV.CLIENT_URL, "http://localhost:5173"].filter(Boolean),
    credentials: true,
  })
);

app.use(cookieParser());

// AUTH
app.use("/api/auth", authRoutes);

// INVITES join par code
app.use("/api/invites", invitesRoutes);

// SERVERS
app.use("/api/servers", serversRoutes);

// SERVER SINGLE
app.use("/api/server", serverSingleRoutes);

// CHANNELS + CHANNEL MESSAGES 
app.use("/api", channelsRoutes);
app.use("/api", channelMessagesRoutes);
app.use("/api", channelMessageDeleteRoutes);

// DM messages
app.use("/api/messages", messageRoutes);

if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
  app.get("*", (req, res) =>
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"))
  );
}

const httpServer = http.createServer(app);
setupSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log("Server running on port :" + PORT);
  connectDB();
});