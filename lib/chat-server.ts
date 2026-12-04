import { randomUUID } from "node:crypto";
import type { Server } from "socket.io";
import {
  DEFAULT_ROOMS,
  cleanName,
  cleanRoom,
  type ClientToServer,
  type Message,
  type RoomInfo,
  type ServerToClient,
} from "./types";

const MAX_HISTORY = 100;
const MAX_TEXT = 1000;
const MAX_ROOMS = 50;

type Member = { name: string; room: string };

export function attachChat(io: Server<ClientToServer, ServerToClient>) {
  const history = new Map<string, Message[]>();
  const members = new Map<string, Member>();
  const typers = new Map<string, Set<string>>();

  for (const r of DEFAULT_ROOMS) history.set(r, []);

  const roomUsers = (room: string) => [
    ...new Set([...members.values()].filter((m) => m.room === room).map((m) => m.name)),
  ];

  const roomList = (): RoomInfo[] =>
    [...history.keys()].map((name) => ({
      name,
      count: [...members.values()].filter((m) => m.room === name).length,
    }));

  const push = (room: string, msg: Omit<Message, "id" | "ts" | "room">) => {
    const full: Message = { ...msg, id: randomUUID(), ts: Date.now(), room };
    const list = history.get(room) ?? [];
    list.push(full);
    if (list.length > MAX_HISTORY) list.shift();
    history.set(room, list);
    io.to(room).emit("message", full);
  };

  const sendTyping = (room: string) =>
    io.to(room).emit("typing", [...(typers.get(room) ?? [])]);

  const leave = (socketId: string) => {
    const member = members.get(socketId);
    if (!member) return;
    members.delete(socketId);
    typers.get(member.room)?.delete(member.name);
    io.sockets.sockets.get(socketId)?.leave(member.room);

    push(member.room, { author: "sistem", text: `${member.name} otaqdan ayrıldı`, system: true });
    io.to(member.room).emit("users", roomUsers(member.room));
    sendTyping(member.room);

    if (!DEFAULT_ROOMS.includes(member.room) && roomUsers(member.room).length === 0) {
      history.delete(member.room);
      typers.delete(member.room);
    }
    io.emit("rooms", roomList());
  };

  io.on("connection", (socket) => {
    socket.emit("rooms", roomList());

    socket.on("join", (payload) => {
      const name = cleanName(payload?.name ?? "");
      const room = cleanRoom(payload?.room ?? "");
      if (!name || !room) return;
      if (!history.has(room) && history.size >= MAX_ROOMS) return;

      const current = members.get(socket.id);
      if (current && current.room === room && current.name === name) return;
      if (current) leave(socket.id);

      if (!history.has(room)) history.set(room, []);
      members.set(socket.id, { name, room });
      socket.join(room);

      socket.emit("history", history.get(room) ?? []);
      push(room, { author: "sistem", text: `${name} otağa qoşuldu`, system: true });
      io.to(room).emit("users", roomUsers(room));
      sendTyping(room);
      io.emit("rooms", roomList());
    });

    socket.on("message", (text) => {
      const member = members.get(socket.id);
      const clean = typeof text === "string" ? text.trim().slice(0, MAX_TEXT) : "";
      if (!member || !clean) return;
      typers.get(member.room)?.delete(member.name);
      sendTyping(member.room);
      push(member.room, { author: member.name, text: clean });
    });

    socket.on("typing", (isTyping) => {
      const member = members.get(socket.id);
      if (!member) return;
      const set = typers.get(member.room) ?? new Set<string>();
      if (isTyping) set.add(member.name);
      else set.delete(member.name);
      typers.set(member.room, set);
      sendTyping(member.room);
    });

    socket.on("disconnect", () => leave(socket.id));
  });
}
