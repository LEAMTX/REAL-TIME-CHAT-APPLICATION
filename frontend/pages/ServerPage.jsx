// // 
// import { useEffect, useMemo, useState } from "react";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import { axiosInstance } from "../lib/axios";
// import { createSocket } from "../lib/socket";

// export default function ServerPage() {
//   const { serverId } = useParams();
//   const navigate = useNavigate();

//   const [channels, setChannels] = useState([]);
//   const [members, setMembers] = useState([]);
//   const [myRole, setMyRole] = useState("MEMBER");

//   const [newChannel, setNewChannel] = useState("");
//   const [inviteCode, setInviteCode] = useState("");
//   const [msg, setMsg] = useState("");

//   const isAdmin = useMemo(() => ["ADMIN", "OWNER"].includes(myRole), [myRole]);
//   const isOwner = useMemo(() => myRole === "OWNER", [myRole]);

//   const load = async () => {
//     const [ch, mem] = await Promise.all([
//       axiosInstance.get(`/servers/${serverId}/channels`),
//       axiosInstance.get(`/servers/${serverId}/members`),
//     ]);
//     setChannels(Array.isArray(ch.data) ? ch.data : []);
//     setMembers(mem.data?.members ?? []);
//   };

//   useEffect(() => {
//     load();
//   }, [serverId]);

//   useEffect(() => {
//     const s = createSocket();

//     s.emit("server:join", { serverId }, (ack) => {
//       if (ack?.ok) setMyRole(ack.role ?? "MEMBER");
//     });

//     return () => {
//       s.emit("server:leave", { serverId });
//       s.disconnect();
//     };
//   }, [serverId]);

//   const createChannel = async () => {
//     setMsg("");
//     const name = newChannel.trim();
//     if (!name) return;

//     try {
//       await axiosInstance.post(`/servers/${serverId}/channels`, { name });
//       setNewChannel("");
//       await load();
//     } catch (e) {
//       setMsg(e?.response?.data?.message ?? "Create channel failed");
//     }
//   };

//   const createInvite = async () => {
//     setMsg("");
//     try {
//       const res = await axiosInstance.post(`/servers/${serverId}/invites`, {});
//       setInviteCode(res.data?.code ?? "");
//       if (!res.data?.code) setMsg("Invite created but code missing");
//     } catch (e) {
//       setMsg(e?.response?.data?.message ?? "Create invite failed");
//     }
//   };

//   const leaveServer = async () => {
//     setMsg("");
//     try {
//       await axiosInstance.delete(`/servers/${serverId}/leave`);
//       navigate("/servers");
//     } catch (e) {
//       setMsg(e?.response?.data?.message ?? "Leave failed");
//     }
//   };

//   const deleteServer = async () => {
//     setMsg("");
//     try {
//       await axiosInstance.delete(`/servers/${serverId}`);
//       navigate("/servers");
//     } catch (e) {
//       setMsg(e?.response?.data?.message ?? "Delete failed");
//     }
//   };

//   return (
//     <div className="w-full max-w-5xl mx-auto">
//       <div className="card bg-base-200 shadow-xl">
//         <div className="card-body gap-6">
//           <div className="flex items-center justify-between">
//             <div className="space-y-1">
//               <h2 className="card-title">Server {serverId}</h2>
//               <div className="flex gap-2 items-center">
//                 <span className="badge badge-neutral">role: {myRole}</span>
//               </div>
//             </div>

//             <div className="flex gap-2">
//               <button className="btn btn-sm" onClick={() => navigate("/servers")}>
//                 ← back to servers
//               </button>
//               {!isOwner && (
//                 <button className="btn btn-sm btn-warning" onClick={leaveServer}>
//                   Leave
//                 </button>
//               )}
//               {isOwner && (
//                 <button className="btn btn-sm btn-error" onClick={deleteServer}>
//                   Delete server
//                 </button>
//               )}
//             </div>
//           </div>

//           {msg && <div className="alert">{msg}</div>}

//           <div className="grid md:grid-cols-2 gap-6">
//             <div className="card bg-base-100">
//               <div className="card-body gap-4">
//                 <h3 className="font-semibold">Channels</h3>

//                 {isAdmin && (
//                   <div className="join w-full">
//                     <input
//                       className="input input-bordered join-item w-full"
//                       value={newChannel}
//                       onChange={(e) => setNewChannel(e.target.value)}
//                       placeholder="New channel name"
//                     />
//                     <button className="btn btn-primary join-item" onClick={createChannel}>
//                       Create channel
//                     </button>
//                   </div>
//                 )}

//                 <ul className="menu bg-base-200 rounded-box">
//                   {channels.map((c) => (
//                     <li key={c._id}>
//                       <Link to={`/channel/${c._id}`}>#{c.name}</Link>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             </div>

//             <div className="card bg-base-100">
//               <div className="card-body gap-4">
//                 <h3 className="font-semibold">Members</h3>

//                 {isAdmin && (
//                   <div className="flex flex-col gap-2">
//                     <button className="btn btn-outline w-fit" onClick={createInvite}>
//                       Create invite
//                     </button>
//                     {inviteCode && (
//                       <div className="alert">
//                         <span className="font-mono">code: {inviteCode}</span>
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 <ul className="menu bg-base-200 rounded-box">
//                   {members.map((m) => {
//                     const uid = m.userId?._id ?? m.userId;
//                     return (
//                       <li key={m._id}>
//                         <div className="flex justify-between w-full">
//                           <span>{m.userId?.fullName ?? uid}</span>
//                           <span className="badge badge-outline">{m.role}</span>
//                         </div>
//                       </li>
//                     );
//                   })}
//                 </ul>
//               </div>
//             </div>
//           </div>

//           <div className="card bg-base-100">
//             <div className="card-body gap-2">
//               <h3 className="font-semibold">Invite someone</h3>
//               <div className="text-sm opacity-70">
//                 Generate an invite code above, then share the code. The other user joins from the
//                 Servers page.
//               </div>
//               <button className="btn btn-sm w-fit" onClick={() => navigate("/servers")}>
//                 Go to Servers page
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { axiosInstance } from "../lib/axios";
import { createSocket } from "../lib/socket";

export default function ServerPage() {
  const { serverId } = useParams();
  const navigate = useNavigate();

  const [channels, setChannels] = useState([]);
  const [members, setMembers] = useState([]);
  const [myRole, setMyRole] = useState("MEMBER");

  const [newChannel, setNewChannel] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [msg, setMsg] = useState("");

  const isAdmin = useMemo(() => ["ADMIN", "OWNER"].includes(myRole), [myRole]);
  const isOwner = useMemo(() => myRole === "OWNER", [myRole]);

  const load = async () => {
    const [ch, mem] = await Promise.all([
      axiosInstance.get(`/servers/${serverId}/channels`),
      axiosInstance.get(`/servers/${serverId}/members`),
    ]);
    setChannels(Array.isArray(ch.data) ? ch.data : []);
    setMembers(mem.data?.members ?? []);
  };

  useEffect(() => {
    load();
  }, [serverId]);

  useEffect(() => {
    const s = createSocket();

    s.emit("server:join", { serverId }, (ack) => {
      if (ack?.ok) setMyRole(ack.role ?? "MEMBER");
    });

    return () => {
      s.emit("server:leave", { serverId });
      s.disconnect();
    };
  }, [serverId]);

  const createChannel = async () => {
    setMsg("");
    const name = newChannel.trim();
    if (!name) return;

    try {
      await axiosInstance.post(`/servers/${serverId}/channels`, { name });
      setNewChannel("");
      await load();
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Create channel failed");
    }
  };

  const createInvite = async () => {
    setMsg("");
    try {
      const res = await axiosInstance.post(`/servers/${serverId}/invites`, {});
      setInviteCode(res.data?.code ?? "");
      if (!res.data?.code) setMsg("Invite created but code missing");
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Create invite failed");
    }
  };

  const leaveServer = async () => {
    setMsg("");
    try {
      await axiosInstance.delete(`/servers/${serverId}/leave`);
      navigate("/servers");
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Leave failed");
    }
  };

  const deleteServer = async () => {
    setMsg("");
    try {
      await axiosInstance.delete(`/servers/${serverId}`);
      navigate("/servers");
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Delete failed");
    }
  };

  const updateRole = async (userId, role) => {
    setMsg("");
    try {
      await axiosInstance.put(`/servers/${serverId}/members/${userId}`, { role });
      await load();
      setMsg("Role updated");
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Role update failed");
    }
  };

  const transferOwnership = async (newOwnerId) => {
    setMsg("");
    try {
      await axiosInstance.post(`/servers/${serverId}/transfer-ownership`, { newOwnerId });
      await load();
      setMsg("Ownership transferred");
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Transfer ownership failed");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body gap-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="card-title">Server {serverId}</h2>
              <div className="flex gap-2 items-center">
                <span className="badge badge-neutral">role: {myRole}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="btn btn-sm" onClick={() => navigate("/servers")}>
                ← back to servers
              </button>
              {!isOwner && (
                <button className="btn btn-sm btn-warning" onClick={leaveServer}>
                  Leave
                </button>
              )}
              {isOwner && (
                <button className="btn btn-sm btn-error" onClick={deleteServer}>
                  Delete server
                </button>
              )}
            </div>
          </div>

          {msg && <div className="alert">{msg}</div>}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card bg-base-100">
              <div className="card-body gap-4">
                <h3 className="font-semibold">Channels</h3>

                {isAdmin && (
                  <div className="join w-full">
                    <input
                      className="input input-bordered join-item w-full"
                      value={newChannel}
                      onChange={(e) => setNewChannel(e.target.value)}
                      placeholder="New channel name"
                    />
                    <button className="btn btn-primary join-item" onClick={createChannel}>
                      Create channel
                    </button>
                  </div>
                )}

                <ul className="menu bg-base-200 rounded-box">
                  {channels.map((c) => (
                    <li key={c._id}>
                      <Link to={`/channel/${c._id}`}>#{c.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card bg-base-100">
              <div className="card-body gap-4">
                <h3 className="font-semibold">Members</h3>

                {isAdmin && (
                  <div className="flex flex-col gap-2">
                    <button className="btn btn-outline w-fit" onClick={createInvite}>
                      Create invite
                    </button>
                    {inviteCode && (
                      <div className="alert">
                        <span className="font-mono">code: {inviteCode}</span>
                      </div>
                    )}
                  </div>
                )}

                <ul className="menu bg-base-200 rounded-box">
                  {members.map((m) => {
                    const uid = m.userId?._id ?? m.userId;
                    const fullName = m.userId?.fullName ?? String(uid);
                    const role = m.role;

                    const isThisOwner = role === "OWNER";
                    const canEditThisMember = isOwner && !isThisOwner;

                    return (
                      <li key={m._id}>
                        <div className="flex justify-between items-center w-full gap-3">
                          <span className="truncate">{fullName}</span>

                          <div className="flex items-center gap-2">
                            {!canEditThisMember && (
                              <span className="badge badge-outline">{role}</span>
                            )}

                            {canEditThisMember && (
                              <>
                                <select
                                  className="select select-sm select-bordered"
                                  value={role}
                                  onChange={(e) => updateRole(uid, e.target.value)}
                                >
                                  <option value="MEMBER">MEMBER</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>

                                <button
                                  className="btn btn-sm btn-outline"
                                  onClick={() => transferOwnership(uid)}
                                >
                                  Transfer owner
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {!isOwner && (
                  <div className="text-sm opacity-70">
                    
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card bg-base-100">
            <div className="card-body gap-2">
              <h3 className="font-semibold">Invite someone</h3>
              <div className="text-sm opacity-70">
               
              </div>
              <button className="btn btn-sm w-fit" onClick={() => navigate("/servers")}>
                Go to Servers page
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}