import { io, type Socket } from "socket.io-client";
import type { ClientToServer, ServerToClient } from "./types";

let socket: Socket<ServerToClient, ClientToServer> | null = null;

export function getSocket() {
  if (!socket) {
    // NEXT_PUBLIC_SOCKET_URL verilibsə ayrıca serverə, yoxsa eyni ünvana qoşulur
    const url = process.env.NEXT_PUBLIC_SOCKET_URL;
    socket = url
      ? io(url, { autoConnect: false, transports: ["websocket", "polling"] })
      : io({ autoConnect: false });
  }
  return socket;
}
