import {create} from 'zustand'; 
import { axiosInstance } from '../lib/axios';
import { toast } from "react-toastify";

export const useAuthStore = create((set, get)=> ({

authUser: null,
isCheckingAuth:true,
isSigningUp: false,
//   isLoggingIn: false,
//   socket: null,
//   onlineUsers: [],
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
}))