// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { axiosInstance } from "../lib/axios";

// export default function ServersPage() {
//   const [servers, setServers] = useState([]);
//   const [name, setName] = useState("");
//   const [loading, setLoading] = useState(true);
//   const navigate = useNavigate();

//   const load = async () => {
//     setLoading(true);
//     try {
//       const res = await axiosInstance.get("/servers");
//       setServers(res.data?.servers ?? []);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     load();
//   }, []);

//   const createServer = async () => {
//     if (!name.trim()) return;
//     await axiosInstance.post("/servers", { name: name.trim() });
//     setName("");
//     await load();
//   };

//   return (
//     <div className="w-full max-w-3xl mx-auto">
//       <div className="card bg-base-200 shadow-xl">
//         <div className="card-body gap-4">
//           <div className="flex items-center justify-between">
//             <h2 className="card-title">Servers</h2>
//             <button className="btn btn-sm" onClick={() => navigate("/dm")}>
//               Back to DM
//             </button>
//           </div>

//           <div className="join w-full">
//             <input
//               className="input input-bordered join-item w-full"
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               placeholder="New server name"
//             />
//             <button className="btn btn-primary join-item" onClick={createServer}>
//               Create
//             </button>
//           </div>

//           {loading ? (
//             <div className="flex justify-center py-6">
//               <span className="loading loading-spinner loading-md" />
//             </div>
//           ) : servers.length === 0 ? (
//             <div className="alert">
//               <span>No servers yet. Create one.</span>
//             </div>
//           ) : (
//             <ul className="menu bg-base-100 rounded-box">
//               {servers.map((s) => (
//                 <li key={s._id}>
//                   <Link to={`/servers/${s._id}`} className="flex justify-between">
//                     <span>{s.name}</span>
//                     <span className="badge badge-outline">open</span>
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { axiosInstance } from "../lib/axios";

export default function ServersPage() {
  const navigate = useNavigate();

  const [servers, setServers] = useState([]);
  const [memberships, setMemberships] = useState([]);

  const [serverName, setServerName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [msg, setMsg] = useState("");

  const [loading, setLoading] = useState(false);

  const load = async () => {
    const res = await axiosInstance.get("/servers");
    setServers(res.data?.servers ?? []);
    setMemberships(res.data?.memberships ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const createServer = async () => {
    setMsg("");
    const name = serverName.trim();
    if (!name) return;

    try {
      setLoading(true);
      const res = await axiosInstance.post("/servers", { name });
      const serverId = res.data?.server?._id;
      setServerName("");
      await load();
      if (serverId) navigate(`/servers/${serverId}`);
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Create server failed");
    } finally {
      setLoading(false);
    }
  };

  const joinByInvite = async () => {
    setMsg("");
    const code = inviteCode.trim();
    if (!code) {
      setMsg("Invite code required");
      return;
    }

    try {
      setLoading(true);
      const res = await axiosInstance.post(`/invites/${encodeURIComponent(code)}/join`);
      const serverId = res.data?.serverId;
      setInviteCode("");
      await load();
      if (serverId) navigate(`/servers/${serverId}`);
      else setMsg("Joined OK but serverId missing");
    } catch (e) {
      setMsg(e?.response?.data?.message ?? "Join failed");
    } finally {
      setLoading(false);
    }
  };

  const roleForServer = (serverId) => {
    const m = memberships.find((x) => String(x.serverId) === String(serverId));
    return m?.role ?? "MEMBER";
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body gap-6">
          <div className="flex items-center justify-between">
            <h2 className="card-title">Servers</h2>
            <button className="btn btn-sm" onClick={() => navigate("/dm")}>
              ← back to dm
            </button>
          </div>

          {msg && <div className="alert">{msg}</div>}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card bg-base-100">
              <div className="card-body gap-4">
                <h3 className="font-semibold">Create a server</h3>

                <div className="join w-full">
                  <input
                    className="input input-bordered join-item w-full"
                    value={serverName}
                    onChange={(e) => setServerName(e.target.value)}
                    placeholder="Server name"
                    disabled={loading}
                  />
                  <button
                    className="btn btn-primary join-item"
                    onClick={createServer}
                    disabled={loading}
                  >
                    {loading ? "..." : "Create"}
                  </button>
                </div>
              </div>
            </div>

            <div className="card bg-base-100">
              <div className="card-body gap-4">
                <h3 className="font-semibold">Join a server</h3>

                <div className="join w-full">
                  <input
                    className="input input-bordered join-item w-full"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Invite code (ex: e4276804)"
                    disabled={loading}
                  />
                  <button
                    className="btn btn-primary join-item"
                    onClick={joinByInvite}
                    disabled={loading}
                  >
                    {loading ? "..." : "Join"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-base-100">
            <div className="card-body gap-4">
              <h3 className="font-semibold">My servers</h3>

              {servers.length === 0 ? (
                <div className="text-sm opacity-70">No servers yet.</div>
              ) : (
                <ul className="menu bg-base-200 rounded-box">
                  {servers.map((s) => (
                    <li key={s._id}>
                      <button
                        className="flex items-center justify-between w-full"
                        onClick={() => navigate(`/servers/${s._id}`)}
                      >
                        <span>{s.name}</span>
                        <span className="badge badge-outline">{roleForServer(s._id)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}