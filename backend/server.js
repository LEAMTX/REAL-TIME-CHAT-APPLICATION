import http from "http";
import app from "./app.js";

import { ENV } from "./src/lib/env.js";
import { connectDB } from "./src/lib/db.js";
import { setupSocket } from "./src/realtime/socket.js";

const PORT = ENV.PORT || 3000;

const httpServer = http.createServer(app);
setupSocket(httpServer);

httpServer.listen(PORT, async () => {
  console.log("Server running on port :" + PORT);
  await connectDB();
});