import { io } from "socket.io-client";


const SOCKET_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export function createSocket() {
  return io(SOCKET_URL, {
    withCredentials: true,     //  envoyer le cookie jwt
    transports: ["websocket"], 
  });
}