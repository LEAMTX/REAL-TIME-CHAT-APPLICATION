import { useState, useRef } from "react";
import { LogOutIcon, VolumeOffIcon, Volume2Icon } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { useChatStore } from "../../store/useChatStore";
import imageCompression from "browser-image-compression";

import { toast } from "react-toastify";

const mouseClickSound = new Audio("/sounds/mouse-click.mp3");

function ProfileHeader() {
  const { logout, authUser, updateProfile } = useAuthStore();
  const { isSoundEnabled, toggleSound } = useChatStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const fileInputRef = useRef(null);
 const MAX_SIZE = 300 * 1024; // 300 KB

 const handleImageUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    const compressedFile = await imageCompression(file, {
      maxSizeMB: 0.15,
      maxWidthOrHeight: 600,
    });

    //DEBUG 
    console.log("Original size:", file.size / 1024, "KB");
    console.log("Compressed size:", compressedFile.size / 1024, "KB");

    const reader = new FileReader();
    reader.readAsDataURL(compressedFile);

    reader.onloadend = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };

  } catch (error) {
    toast.error("Erreur lors de la compression image");
  }
};

  return (
    <div className="p-6 border-b border-slate-700/50">
      <div className="flex items-center justify-between gap-6">

        <div className="flex items-center gap-3">
       {/* AVATAR */}
<div className="flex flex-col items-center">
  
  <div className="avatar online">
    <button
      className="size-14 rounded-full overflow-hidden relative group"
      onClick={() => fileInputRef.current.click()}
    >
      <img
        src={selectedImg || authUser?.profilePic || "/avatar.png"}
        alt="User image"
        className="size-full object-cover"
      />
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <span className="text-white text-xs">Change</span>
      </div>
    </button>

    <input
      type="file"
      accept="image/*"
      ref={fileInputRef}
      onChange={handleImageUpload}
      className="hidden"
    />
  </div>

  <p className="text-xs text-slate-400 mt-1">
    Image max recommandée : 300 KB
  </p>

</div>


          {/* USERNAME & ONLINE TEXT */}
          <div>
            <h3 className="text-slate-200 font-medium text-base max-w-[180px] truncate">
               {authUser?.fullName || "User"}
            </h3>

            <p className="text-slate-400 text-xs">Online</p>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex gap-4 items-center">
          {/* LOGOUT BTN */}
          <button
            className="text-slate-400 hover:text-slate-200 transition-colors"
            onClick={logout}
          >
            <LogOutIcon className="size-5" />
          </button>
            {/* SOUND TOGGLE BTN */}
          <button
            className="text-slate-400 hover:text-slate-200 transition-colors"
            onClick={() => {
              // play click sound before toggling
              mouseClickSound.currentTime = 0; // reset to start
              mouseClickSound.play().catch((error) => console.log("Audio play failed:", error));
              toggleSound();
            }}
          >
            {isSoundEnabled ? (
              <Volume2Icon className="size-5" />
            ) : (
              <VolumeOffIcon className="size-5" />
            )}
          </button>

        </div>
      </div>
    </div>
  );
}
export default ProfileHeader;