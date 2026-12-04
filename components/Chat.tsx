"use client";

import { useEffect, useRef, useState } from "react";
import JoinForm from "./JoinForm";
import { getSocket } from "@/lib/socket";
import { DEFAULT_ROOMS, cleanRoom, type Message, type RoomInfo } from "@/lib/types";

const timeFmt = new Intl.DateTimeFormat("az", { hour: "2-digit", minute: "2-digit" });

export default function Chat() {
  const [me, setMe] = useState<string | null>(null);
  const [room, setRoom] = useState(DEFAULT_ROOMS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<string[]>([]);
  const [rooms, setRooms] = useState<RoomInfo[]>(DEFAULT_ROOMS.map((name) => ({ name, count: 0 })));
  const [typers, setTypers] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const [text, setText] = useState("");
  const [newRoom, setNewRoom] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Server hadisələrini dinlə
  useEffect(() => {
    if (!me) return;
    const socket = getSocket();
    const onHistory = (m: Message[]) => setMessages(m);
    const onMessage = (m: Message) => setMessages((prev) => [...prev, m].slice(-200));
    const onDisconnect = () => setConnected(false);

    socket.on("history", onHistory);
    socket.on("message", onMessage);
    socket.on("users", setUsers);
    socket.on("rooms", setRooms);
    socket.on("typing", setTypers);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("history", onHistory);
      socket.off("message", onMessage);
      socket.off("users", setUsers);
      socket.off("rooms", setRooms);
      socket.off("typing", setTypers);
      socket.off("disconnect", onDisconnect);
    };
  }, [me]);

  // Otağa qoşul (ilk dəfə, otaq dəyişəndə və yenidən bağlananda)
  useEffect(() => {
    if (!me) return;
    const socket = getSocket();
    const join = () => {
      setConnected(true);
      socket.emit("join", { name: me, room });
    };
    socket.on("connect", join);
    if (socket.connected) join();
    else socket.connect();
    return () => {
      socket.off("connect", join);
    };
  }, [me, room]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const value = text.trim();
    if (!value) return;
    const socket = getSocket();
    socket.emit("message", value);
    socket.emit("typing", false);
    setText("");
  };

  const onType = (value: string) => {
    setText(value);
    const socket = getSocket();
    socket.emit("typing", value.length > 0);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit("typing", false), 1500);
  };

  const switchRoom = (name: string) => {
    if (name === room) return;
    setMessages([]);
    setTypers([]);
    setRoom(name);
  };

  const createRoom = () => {
    const name = cleanRoom(newRoom);
    if (!name) return;
    setNewRoom("");
    switchRoom(name);
  };

  if (!me) return <JoinForm onJoin={setMe} />;

  const others = typers.filter((n) => n !== me);
  const typingText =
    others.length === 0
      ? ""
      : others.length === 1
        ? `${others[0]} yazır…`
        : `${others.slice(0, 2).join(", ")} yazır…`;

  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <span>Söhbət</span>
          <small className={connected ? "on" : "off"}>{connected ? "bağlıdır" : "bağlantı yoxdur"}</small>
        </div>

        <nav aria-label="Otaqlar">
          <h2>Otaqlar</h2>
          <ul className="rooms">
            {rooms.map((r) => (
              <li key={r.name}>
                <button
                  className={r.name === room ? "room active" : "room"}
                  onClick={() => switchRoom(r.name)}
                >
                  <span># {r.name}</span>
                  <em>{r.count}</em>
                </button>
              </li>
            ))}
          </ul>
          <div className="new-room">
            <input
              value={newRoom}
              maxLength={24}
              placeholder="Yeni otaq adı"
              onChange={(e) => setNewRoom(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createRoom()}
            />
            <button onClick={createRoom} disabled={!cleanRoom(newRoom)}>
              Yarat
            </button>
          </div>
        </nav>

        <section className="people">
          <h2>Otaqda ({users.length})</h2>
          <ul>
            {users.map((u) => (
              <li key={u}>
                <i aria-hidden /> {u}
                {u === me && " (sən)"}
              </li>
            ))}
          </ul>
        </section>
      </aside>

      <main className="main">
        <header className="topbar">
          <h1># {room}</h1>
          <span>{users.length} nəfər onlayn</span>
        </header>

        <div className="messages" role="log" aria-live="polite">
          {messages.length === 0 && <p className="empty">Hələ mesaj yoxdur. İlk sözü sən de.</p>}
          {messages.map((m) =>
            m.system ? (
              <p key={m.id} className="system">
                {m.text}
              </p>
            ) : (
              <div key={m.id} className={m.author === me ? "msg mine" : "msg"}>
                {m.author !== me && <b>{m.author}</b>}
                <div className="bubble">{m.text}</div>
                <time>{timeFmt.format(m.ts)}</time>
              </div>
            ),
          )}
          <div ref={bottomRef} />
        </div>

        <div className="typing" aria-live="polite">
          {typingText}
        </div>

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            value={text}
            maxLength={1000}
            placeholder={`# ${room} otağına yaz`}
            onChange={(e) => onType(e.target.value)}
          />
          <button type="submit" disabled={!text.trim()}>
            Göndər
          </button>
        </form>
      </main>
    </div>
  );
}
