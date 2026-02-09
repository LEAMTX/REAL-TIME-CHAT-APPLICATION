import { useEffect, useRef } from "react";
import { useAuthStore } from "../../store/useAuthStore";
import { useChatStore } from "../../store/useChatStore";
import ChatHeader from "./ChatHeader";
import NoChatHistoryPlaceholder from "./NoChatHistoryPlaceholder";
import MessageInput from "./MessageInput";
import MessagesLoadingSkeleton from "./MessagesLoadingSkeleton";

function ChatContainer() {
  const {
    selectedUser,
    getMessagesByUserId,
    messages,
    isMessagesLoading,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();

  const { authUser } = useAuthStore();
  const myId = authUser?._id;

  const safeMessages = Array.isArray(messages) ? messages : [];
  const messageEndRef = useRef(null);

  useEffect(() => {
    // 1) selectedUser peut être null/undefined au premier render
    if (!selectedUser?._id) return;

    // 2) getMessagesByUserId peut être undefined si le store ne l’expose pas
    if (typeof getMessagesByUserId === "function") {
      getMessagesByUserId(selectedUser._id);
    }

    // 3) subscribeToMessages peut être undefined si on  ne l’as pas implémenté dans useChatStore
    if (typeof subscribeToMessages === "function") {
      subscribeToMessages();
    }

    // 4) idem pour unsubscribeFromMessages
    return () => {
      if (typeof unsubscribeFromMessages === "function") {
        unsubscribeFromMessages();
      }
    };
  }, [selectedUser?._id, getMessagesByUserId, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [safeMessages.length]);

  // 5) attention : éviter selectedUser.fullName quand selectedUser est undefined
  if (!selectedUser?._id) {
    return (
      <>
        <ChatHeader />
        <div className="flex-1 px-6 overflow-y-auto py-8">
          <NoChatHistoryPlaceholder name="" />
        </div>
        <MessageInput />
      </>
    );
  }

  return (
    <>
      <ChatHeader />

      <div className="flex-1 px-6 overflow-y-auto py-8">
        {safeMessages.length > 0 && !isMessagesLoading ? (
          <div className="max-w-3xl mx-auto space-y-6">
            {safeMessages.map((msg) => (
              <div
                key={msg._id}
                className={`chat ${msg.senderId === myId ? "chat-end" : "chat-start"}`}
              >
                <div
                  className={`chat-bubble relative ${
                    msg.senderId === myId
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-800 text-slate-200"
                  }`}
                >
                  {msg.image && (
                    <img src={msg.image} alt="Shared" className="rounded-lg h-48 object-cover" />
                  )}

                  {msg.text && <p className="mt-2">{msg.text}</p>}

                  <p className="text-xs mt-1 opacity-75 flex items-center gap-1">
                    {new Date(msg.createdAt).toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            <div ref={messageEndRef} />
          </div>
        ) : isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : (
          <NoChatHistoryPlaceholder name={selectedUser.fullName ?? ""} />
        )}
      </div>

      <MessageInput />
    </>
  );
}

export default ChatContainer;