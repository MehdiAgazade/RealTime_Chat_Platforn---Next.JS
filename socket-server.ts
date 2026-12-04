// Ayrıca real vaxt serveri: sayt Vercel-də, bu server Railway/Render/Fly.io-da işləyir
import { createServer } from "node:http";
import { Server } from "socket.io";
import { attachChat } from "./lib/chat-server";
import type { ClientToServer, ServerToClient } from "./lib/types";

const port = Number(process.env.PORT) || 4000;
const origins = (process.env.ALLOWED_ORIGINS ?? "*")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok");
    return;
  }
  res.writeHead(404);
  res.end();
});

const io = new Server<ClientToServer, ServerToClient>(httpServer, {
  cors: { origin: origins.includes("*") ? true : origins },
});
attachChat(io);

httpServer.listen(port, () => {
  console.log(`> Socket serveri hazırdır: port ${port}`);
});
