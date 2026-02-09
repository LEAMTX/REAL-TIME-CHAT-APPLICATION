import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { axiosInstance } from "../lib/axios";
import { createSocket } from "../lib/socket";
import { useAuthStore } from "../store/useAuthStore";

export default function ChannelPage() {
  const { channelId } = useParams();
  const { authUser } = useAuthStore();

  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typingUserIds, setTypingUserIds] = useState([]);

  const isMeTypingRef = useRef(false);
  const typingTimeoutRef = useRef(null);

  const meId = useMemo(() => String(authUser?._id ?? ""), [authUser]);

  const loadHistory = async () => {
    const res = await axiosInstance.get(`/channels/${channelId}/messages?limit=100`);
    setMessages(res.data?.messages ?? []);
  };

  useEffect(() => {
    if (!channelId) return;
    loadHistory();
  }, [channelId]);

  useEffect(() => {
    if (!channelId) return;

    const s = createSocket();
    setSocket(s);

    s.emit("channel:join", { channelId }, (ack) => {
      // ack.role disponible si besoin
      // console.log("join ack", ack);
    });

    s.on("message:new", (payload) => {
      if (!payload?.message) return;
      setMessages((prev) => [...prev, payload.message]);
    });

    s.on("typing:update", (payload) => {
      if (!payload?.channelId || payload.channelId !== channelId) return;
      const uid = String(payload.userId);
      if (uid === meId) return;

      setTypingUserIds((prev) => {
        const set = new Set(prev);
        if (payload.isTyping) set.add(uid);
        else set.delete(uid);
        return Array.from(set);
      });
    });

    return () => {
      s.disconnect();
    };
  }, [channelId, meId]);

  const sendMessage = () => {
    if (!socket || !input.trim()) return;

    socket.emit("message:send", { channelId, content: input }, () => {});
    setInput("");
    stopTyping();
  };

  const startTyping = () => {
    if (!socket) return;
    if (!isMeTypingRef.current) {
      isMeTypingRef.current = true;
      socket.emit("typing:start", { channelId });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 800);
  };

  const stopTyping = () => {
    if (!socket) return;
    if (isMeTypingRef.current) {
      isMeTypingRef.current = false;
      socket.emit("typing:stop", { channelId });
    }
    clearTimeout(typingTimeoutRef.current);
  };

  const deleteMsg = async (id) => {
  await fetch(`http://localhost:3000/messages/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
};

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body gap-4">
          <div className="flex items-center justify-between">
            <h2 className="card-title">Channel {channelId}</h2>
            <Link className="btn btn-sm" to="/servers">
              ← back to servers
            </Link>
          </div>

          <div className="chat chat-start">
            {typingUserIds.length > 0 && (
              <div className="badge badge-info">
                typing: {typingUserIds.join(", ")}
              </div>
            )}
          </div>

          <div className="bg-base-100 rounded-box p-4 h-[420px] overflow-y-auto space-y-2">
            {messages.map((msg) => {
              const isMine = String(msg.authorId) === meId;
              return (
                <div key={msg._id} className={`chat ${isMine ? "chat-end" : "chat-start"}`}>
                  <div className="chat-header opacity-70 text-xs">
                    {isMine ? "me" : String(msg.authorId)}
                  </div>

                  <div className="chat-bubble">
                    {msg.content}
                    {msg.imageUrl ? (
                      <div className="mt-2">
                        <img src={msg.imageUrl} alt="" className="max-w-xs rounded" />
                      </div>
                    ) : null}
                  </div>

                  {isMine && (
                    <div className="chat-footer">
                      <button
                        className="btn btn-xs btn-outline"
                        onClick={() => deleteMsg(msg._id)}
                      >
                        delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="join w-full">
            <input
              className="input input-bordered join-item w-full"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                startTyping();
              }}
              onBlur={stopTyping}
              placeholder="Type message..."
            />
            <button className="btn btn-primary join-item" onClick={sendMessage}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}