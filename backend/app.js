import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { ENV } from "./lib/env.js";

import serversRoutes from "./routes/servers.route.js";
import authRoutes from "./routes/auth.routes.js";
import channelsRoutes from "./routes/channels.route.js";
import messageRoutes from "./routes/message.route.js";
import channelMessagesRoutes from "./routes/channelsmessages.route.js";
import channelMessageDeleteRoutes from "./routes/channelsmessagesdeleate.route.js";
import serverSingleRoutes from "./routes/serveurSingle.route.js";

const app = express();
const __dirname = path.resolve();

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(
  cors({
    origin: [ENV.CLIENT_URL, "http://localhost:5173"].filter(Boolean),
    credentials: true,
  })
);

app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/api/auth", authRoutes);

app.use("/servers", serversRoutes);
app.use("/api/servers", serversRoutes);

app.use("/server", serverSingleRoutes);
app.use("/api/server", serverSingleRoutes);

app.use("/api", channelsRoutes);
app.use("/api", channelMessagesRoutes);
app.use("/api", channelMessageDeleteRoutes);

app.use("/api/messages", messageRoutes);

if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
  app.get("*", (req, res) =>
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"))
  );
}

export default app;