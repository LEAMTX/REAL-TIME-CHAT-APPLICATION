import {create} from 'zustand'; 
import { axiosInstance } from '../lib/axios';
import { toast } from "react-toastify";

export const useAuthStore = create((set, get)=> ({

authUser: null,
isCheckingAuth:true,
isSigningUp: false,
isLoggingIn: false,
//   socket: null,
  onlineUsers: [],
checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check"); //base url already /api, so /api/auth/check
      set({ authUser: res.data });
      
    } catch (error) {
      console.log("Error in authCheck:", error);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  }, 

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data });

      toast.success("Account created successfully! 👏");
    //   get().connectSocket();
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isSigningUp: false });
    }
  },
  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data });

      toast.success("Logged in successfully");

    //   get().connectSocket();
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isLoggingIn: false });
    }
  },
   logout: async () => {
  try {
    const res = await axiosInstance.post("/auth/logout");
    console.log(res.data); // { message: "Logged out successfully" }
    set({ authUser: null });
    toast.success("Logged out successfully");
  } catch (error) {
    console.log("Logout error:", error);
    toast.error("Error logging out");
  } finally {
    return Promise.resolve(); // garantit que await fonctionne
  }
},
updateProfile: async (data) => {
  try {
    const res = await axiosInstance.put("/auth/update-profile", data);
    set({ authUser: res.data });
    toast.success("Profile updated successfully");
  } catch (error) {
    console.log("Error in update profile:", error);
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Error updating profile";
    toast.error(message);
  }
},


}))