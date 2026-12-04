// Lokal və ya tək-serverli deploy: Next.js + Socket.IO bir yerdə
import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import { attachChat } from "./lib/chat-server";
import type { ClientToServer, ServerToClient } from "./lib/types";

const dev = process.env.NODE_ENV !== "production";
const port = Number(process.env.PORT) || 3000;

const app = next({ dev, hostname: "localhost", port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));
  const io = new Server<ClientToServer, ServerToClient>(httpServer);
  attachChat(io);
  httpServer.listen(port, () => {
    console.log(`> Söhbət hazırdır: http://localhost:${port} (${dev ? "dev" : "production"})`);
  });
});
