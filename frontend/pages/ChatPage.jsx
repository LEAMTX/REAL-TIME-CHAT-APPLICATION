import { useChatStore } from "../store/useChatStore";
import BorderAnimatedContainer from "../src/component/BorderAnimatedContainer";
import ProfileHeader from "../src/component/ProfileHeader";
import ActiveTabSwitch from "../src/component/ActiveTabSwitch";
import ChatsList from "../src/component/ChatsList";
import ContactList from "../src/component/ContactList";
import ChatContainer from "../src/component/ChatContainer";
import NoConversationPlaceholder from "../src/component/NoConversationPlaceholder";

function ChatPage() {
  const { activeTab, selectedUser } = useChatStore();

  return (
    <div className="min-h-screen bg-slate-900 relative flex items-center justify-center p-4 overflow-hidden text-white">
      <div className="relative w-full max-w-6xl h-[800px] z-10">
        <BorderAnimatedContainer>
          <div className="w-80 bg-slate-800/50 backdrop-blur-sm flex flex-col">
            <ProfileHeader />
            <ActiveTabSwitch />

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {activeTab === "chats" ? <ChatsList /> : <ContactList />}
            </div>
          </div>

          <div className="flex-1 flex flex-col bg-slate-900/50 backdrop-blur-sm">
            {selectedUser ? <ChatContainer /> : <NoConversationPlaceholder />}
          </div>
        </BorderAnimatedContainer>
      </div>
    </div>
  );
}

export default ChatPage;