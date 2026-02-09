import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  // state
  allContacts: [],
  chats: [],
  messages: [],
  activeTab: "chats",
  selectedUser: null,

  isUsersLoading: false,
  isMessagesLoading: false,

  isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled")) === true,

 
  toggleSound: () => {
    const next = !get().isSoundEnabled;
    localStorage.setItem("isSoundEnabled", JSON.stringify(next));
    set({ isSoundEnabled: next });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedUser: (selectedUser) => set({ selectedUser }),

  // api
  getAllContacts: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/contacts");
      set({ allContacts: Array.isArray(res.data) ? res.data : [] });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load contacts");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMyChatPartners: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/chats");
      set({ chats: Array.isArray(res.data) ? res.data : [] });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load chats");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessagesByUserId: async (userId) => {
    if (!userId) return;

    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: Array.isArray(res.data) ? res.data : [] });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser } = get();
    const { authUser } = useAuthStore.getState();

    if (!selectedUser?._id) {
      toast.error("No selected user");
      return;
    }

    if (!authUser?._id) {
      toast.error("Not authenticated");
      return;
    }

    const text = messageData?.text ?? "";
    const image = messageData?.image ?? null;

    if (!text.trim() && !image) {
      toast.error("Text or image is required");
      return;
    }

    // Debug 
    console.log("POST /messages/send", {
      receiver: selectedUser._id,
      textLen: text.length,
      imageType: typeof image,
      imageLen: typeof image === "string" ? image.length : null,
    });

    const tempId = `temp-${Date.now()}`;

    const optimisticMessage = {
      _id: tempId,
      senderId: authUser._id,
      receiverId: selectedUser._id,
      text: text.trim(),
      image,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    };

    set((state) => ({ messages: [...state.messages, optimisticMessage] }));

    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, {
        text: text.trim(),
        image, // IMPORTANT: pour Cloudinary (backend actuel), image doit être une string base64 (data URL)
      });

      set((state) => ({
        messages: state.messages.map((m) => (m._id === tempId ? res.data : m)),
      }));
    } catch (error) {
      console.log(
        "SEND ERROR",
        error?.response?.status,
        error?.response?.data,
        error?.message
      );

      set((state) => ({
        messages: state.messages.filter((m) => m._id !== tempId),
      }));

      toast.error(error?.response?.data?.message || "Failed to send message");
    }
  },

  // SOCKETS (désactivés tant que non implémentés)
  subscribeToMessages: () => {
    return;
  },

  unsubscribeFromMessages: () => {
    return;
  },
}));