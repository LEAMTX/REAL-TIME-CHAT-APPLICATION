// backend/src/realtime/socket.js
import { Server as IOServer } from "socket.io";
import cookie from "cookie";
import jwt from "jsonwebtoken";

import { ENV } from "../lib/env.js";
import Membership from "../models/Membership.js";
import Channel from "../models/Channel.js";
import ChannelMessage from "../models/ChannelMessage.js";

const onlineByServer = new Map(); // serverId -> Map(userId -> count)

function incOnline(serverId, userId) {
  if (!onlineByServer.has(serverId)) onlineByServer.set(serverId, new Map());
  const m = onlineByServer.get(serverId);
  m.set(userId, (m.get(userId) ?? 0) + 1);
}
function decOnline(serverId, userId) {
  const m = onlineByServer.get(serverId);
  if (!m) return;
  const next = (m.get(userId) ?? 0) - 1;
  if (next <= 0) m.delete(userId);
  else m.set(userId, next);
  if (m.size === 0) onlineByServer.delete(serverId);
}
function showOnline(serverId) {
  const m = onlineByServer.get(serverId);
  if (!m) return [];
  return Array.from(m.keys());
}

export function setupSocket(httpServer) {
  const io = new IOServer(httpServer, {
    cors: {
      origin: [ENV.CLIENT_URL, "http://localhost:5173"].filter(Boolean),
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie || "";
      const parsed = cookie.parse(rawCookie);
      const token = parsed.jwt;
      if (!token) return next(new Error("UNAUTHORIZED"));

      const decoded = jwt.verify(token, ENV.JWT_SECRET);
      if (!decoded?.userId) return next(new Error("UNAUTHORIZED"));

      socket.userId = decoded.userId;
      socket._serversJoined = new Set(); 
      return next();
    } catch {
      return next(new Error("UNAUTHORIZED"));
    }
  });

  io.on("connection", (socket) => {
    // ---- SERVER presence ----
    socket.on("server:join", async ({ serverId }, ack) => {
      try {
        const m = await Membership.findOne({ serverId, userId: socket.userId });
        if (!m) return ack?.({ ok: false, error: { code: "FORBIDDEN" } });

        socket.join(`server:${serverId}`);
        socket._serversJoined.add(String(serverId));

        incOnline(String(serverId), String(socket.userId));
        io.to(`server:${serverId}`).emit("presence:update", {
          serverId,
          onlineUserIds: showOnline(String(serverId)),
        });

        return ack?.({ ok: true, role: m.role });
      } catch {
        return ack?.({ ok: false, error: { code: "SERVER_ERROR" } });
      }
    });

    socket.on("server:leave", ({ serverId }) => {
      socket.leave(`server:${serverId}`);
      if (socket._serversJoined?.has(String(serverId))) {
        decOnline(String(serverId), String(socket.userId));
        socket._serversJoined.delete(String(serverId));
        io.to(`server:${serverId}`).emit("presence:update", {
          serverId,
          onlineUserIds: showOnline(String(serverId)),
        });
      }
    });

    // ---- CHANNEL ----
    socket.on("channel:join", async ({ channelId }, ack) => {
      try {
        const channel = await Channel.findById(channelId);
        if (!channel) return ack?.({ ok: false, error: { code: "NOT_FOUND" } });

        const m = await Membership.findOne({ serverId: channel.serverId, userId: socket.userId });
        if (!m) return ack?.({ ok: false, error: { code: "FORBIDDEN" } });

        // join server room for presence too (if not already)
        const serverId = String(channel.serverId);
        socket.join(`server:${serverId}`);
        if (!socket._serversJoined.has(serverId)) {
          socket._serversJoined.add(serverId);
          incOnline(serverId, String(socket.userId));
          io.to(`server:${serverId}`).emit("presence:update", {
            serverId,
            onlineUserIds: showOnline(serverId),
          });
        }

        socket.join(`channel:${channelId}`);
        return ack?.({ ok: true, role: m.role, serverId });
      } catch {
        return ack?.({ ok: false, error: { code: "SERVER_ERROR" } });
      }
    });

    socket.on("typing:start", ({ channelId }) => {
      io.to(`channel:${channelId}`).emit("typing:update", {
        channelId,
        userId: socket.userId,
        isTyping: true,
      });
    });

    socket.on("typing:stop", ({ channelId }) => {
      io.to(`channel:${channelId}`).emit("typing:update", {
        channelId,
        userId: socket.userId,
        isTyping: false,
      });
    });

    socket.on("message:send", async ({ channelId, content = "", imageUrl = "" }, ack) => {
      try {
        const channel = await Channel.findById(channelId);
        if (!channel) return ack?.({ ok: false, error: { code: "NOT_FOUND" } });

        const m = await Membership.findOne({ serverId: channel.serverId, userId: socket.userId });
        if (!m) return ack?.({ ok: false, error: { code: "FORBIDDEN" } });

        if (!content.trim() && !imageUrl) return ack?.({ ok: false, error: { code: "VALIDATION" } });

        const msg = await ChannelMessage.create({
          channelId,
          authorId: socket.userId,
          content: content.trim(),
          imageUrl,
        });

        io.to(`channel:${channelId}`).emit("message:new", { message: msg });
        return ack?.({ ok: true, data: msg });
      } catch {
        return ack?.({ ok: false, error: { code: "SERVER_ERROR" } });
      }
    });

    socket.on("disconnect", () => {
      if (!socket._serversJoined) return;
      for (const serverId of socket._serversJoined) {
        decOnline(String(serverId), String(socket.userId));
        io.to(`server:${serverId}`).emit("presence:update", {
          serverId,
          onlineUserIds: showOnline(String(serverId)),
        });
      }
      socket._serversJoined.clear();
    });
  });

  return io;
}