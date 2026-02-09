import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import ChatPage from "../pages/ChatPage";
import LoginPage from "../pages/LoginPage";
import SignUpPage from "../pages/SignUpPage";
import ChannelPage from "../pages/ChannelPage";
import ServersPage from "../pages/ServersPage";
import ServerPage from "../pages/ServerPage";

import { useAuthStore } from "../store/useAuthStore";
import { useEffect } from "react";
import PageLoader from "./component/PageLoader";
import Toaster from "react-hot-toast";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const { checkAuth, isCheckingAuth, authUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) return <PageLoader />;

  console.log("auth user", authUser);

  return (
    <div className="min-h-screen bg-slate-900 relative flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]" />
      <div className="absolute top-0 -left-4 size-96 pointer-events-none bg-pink-500 opacity-20 blur-[100px]" />
      <div className="absolute bottom-0 -right-4 size-96 pointer-events-none bg-cyan-500 opacity-20 blur-[100px]" />

      <ToastContainer />

      <div className="relative z-10 w-full text-base-content">

        {authUser && (
          <div className="navbar bg-base-200 shadow-md mb-4 rounded-box">
            <div className="flex-1 gap-2">
              <button
                className="btn btn-ghost"
                onClick={() => navigate("/dm")}
              >
                DM
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => navigate("/servers")}
              >
                Servers
              </button>
            </div>
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={authUser ? <Navigate to="/dm" /> : <Navigate to="/login" />}
          />

          <Route
            path="/login"
            element={!authUser ? <LoginPage /> : <Navigate to="/dm" />}
          />

          <Route
            path="/signup"
            element={!authUser ? <SignUpPage /> : <Navigate to="/dm" />}
          />

          <Route
            path="/dm"
            element={authUser ? <ChatPage /> : <Navigate to="/login" />}
          />

          <Route
            path="/servers"
            element={authUser ? <ServersPage /> : <Navigate to="/login" />}
          />

          <Route
            path="/servers/:serverId"
            element={authUser ? <ServerPage /> : <Navigate to="/login" />}
          />

          <Route
            path="/channel/:channelId"
            element={authUser ? <ChannelPage /> : <Navigate to="/login" />}
          />
        </Routes>
      </div>

      <Toaster />
    </div>
  );
}

export default App;