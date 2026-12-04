export type Message = {
  id: string;
  room: string;
  author: string;
  text: string;
  ts: number;
  system?: boolean;
};

export type RoomInfo = { name: string; count: number };

export interface ServerToClient {
  history: (messages: Message[]) => void;
  message: (message: Message) => void;
  users: (names: string[]) => void;
  rooms: (rooms: RoomInfo[]) => void;
  typing: (names: string[]) => void;
}

export interface ClientToServer {
  join: (payload: { name: string; room: string }) => void;
  message: (text: string) => void;
  typing: (isTyping: boolean) => void;
}

export const DEFAULT_ROOMS = ["umumi", "texnologiya", "azad-movzu"];

export function cleanRoom(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9əöüçşğı_-]/g, "")
    .slice(0, 24);
}

export function cleanName(input: string): string {
  return input.trim().replace(/\s+/g, " ").slice(0, 20);
}
