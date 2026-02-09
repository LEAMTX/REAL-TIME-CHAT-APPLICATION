import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { createSocket } from "../lib/socket";

export const useServerStore = create((set, get) => ({
  servers: [],
  channels: [],
  channelMessages: [],

  selectedServer: null,
  selectedChannel: null,

  socket: null,

  isServersLoading: false,
  isChannelsLoading: false,
  isChannelMessagesLoading: false,

  loadMyServers: async () => {
    set({ isServersLoading: true });
    try {
      
      const res = await axiosInstance.get("/servers");
      set({ servers: Array.isArray(res.data) ? res.data : [] });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load servers");
    } finally {
      set({ isServersLoading: false });
    }
  },

  createServer: async (name) => {
    if (!name?.trim()) return;
    try {
      const res = await axiosInstance.post("/servers", { name: name.trim() });
     
      const created = res.data?.server ?? res.data;
      set((s) => ({ servers: [created, ...s.servers] }));
      set({ selectedServer: created });
      return res.data;
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to create server");
    }
  },

  selectServer: async (server) => {
    set({ selectedServer: server, selectedChannel: null, channels: [], channelMessages: [] });
    await get().loadServerChannels(server._id);
  },

  loadServerChannels: async (serverId) => {
    if (!serverId) return;
    set({ isChannelsLoading: true });
    try {
      
      const res = await axiosInstance.get(`/servers/${serverId}/channels`);
      set({ channels: Array.isArray(res.data) ? res.data : [] });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load channels");
    } finally {
      set({ isChannelsLoading: false });
    }
  },

  selectChannel: async (channel) => {
    set({ selectedChannel: channel, channelMessages: [] });
    await get().loadChannelHistory(channel._id);
    get().joinChannelSocket(channel._id);
  },

  loadChannelHistory: async (channelId) => {
    if (!channelId) return;
    set({ isChannelMessagesLoading: true });
    try {
      
      const res = await axiosInstance.get(`/channels/${channelId}/messages`);
      set({ channelMessages: Array.isArray(res.data) ? res.data : [] });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load channel history");
    } finally {
      set({ isChannelMessagesLoading: false });
    }
  },

  // ---- SOCKET ----
  connectSocket: () => {
    if (get().socket) return get().socket;

    const s = createSocket();
    s.on("message:new", (payload) => {
      const current = get().selectedChannel?._id;
      if (payload?.channelId === current && payload?.message) {
        set((st) => ({ channelMessages: [...st.channelMessages, payload.message] }));
      }
    });

    set({ socket: s });
    return s;
  },

  joinChannelSocket: (channelId) => {
    if (!channelId) return;
    const s = get().connectSocket();

    s.emit("channel:join", { channelId }, (ack) => {
      if (!ack?.ok) {
        toast.error(ack?.message || "Join channel failed");
      }
    });
  },

  sendChannelMessage: (channelId, content) => {
    const s = get().socket ?? get().connectSocket();
    if (!channelId || !content?.trim()) return;

    s.emit("message:send", { channelId, content: content.trim() }, (ack) => {
      if (!ack?.ok) toast.error(ack?.message || "Send failed");
    });
  },

  disconnectSocket: () => {
    get().socket?.disconnect();
    set({ socket: null });
  },
}));