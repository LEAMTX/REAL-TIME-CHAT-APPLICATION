import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

import BorderAnimatedContainer from "../src/component/BorderAnimatedContainer"; //ok
import ProfileHeader from "../src/component/ProfileHeader";
import ActiveTabSwitch from "../src/component/ActiveTabSwitch";
import ChatsList from "../src/component/ChatsList";
import ContactList from "../src/component/ContactList";
import ChatContainer from "../src/component/ChatContainer";
import NoConversationPlaceholder from "../src/component/NoConversationPlaceholder";

function ChatPage() {

  const { activeTab, selectedUser } = useChatStore();

  // const logout = useAuthStore((state) => state.logout);
  // const navigate = useNavigate();

  // const handleLogout = async () => {
  //   try {
  //     await logout();       // call logout function from the store
  //     navigate("/login");   // redirect to login page
  //   } catch (error) {
  //     console.error("Logout failed:", error);
  //   }
  // };

  return (
    <div className="min-h-screen bg-slate-900 relative flex items-center justify-center p-4 overflow-hidden text-white">
      {/* bouton logout */}
      {/* <div className="absolute top-4 right-4 z-20">
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div> */}

      {/* contenu principal chat */}
      <div className="relative w-full max-w-6xl h-[800px] z-10">
        <BorderAnimatedContainer>
          {/* LEFT SIDE */}
          <div className="w-80 bg-slate-800/50 backdrop-blur-sm flex flex-col">
            <ProfileHeader />
            <ActiveTabSwitch />

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {activeTab === "chats" ? <ChatsList /> : <ContactList />}
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex-1 flex flex-col bg-slate-900/50 backdrop-blur-sm">
            {selectedUser ? <ChatContainer /> : <NoConversationPlaceholder />}
            {/* if no selected user, there is no conversation in the folder */}
          </div>
        </BorderAnimatedContainer>
      </div>
    </div>
  );
}

export default ChatPage;
