import fs from "fs";
import path from "path";

const HISTORY_FILE = path.join(process.cwd(), "history.json");

export interface StoredMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Session {
  sessionId: string;
  title: string;
  createdAt: string;
  messages: StoredMessage[];
}

const loadHistory = (): Record<string, Session> => {
  if (!fs.existsSync(HISTORY_FILE)) return {};
  return JSON.parse(fs.readFileSync(HISTORY_FILE, "utf-8"));
};

const saveHistory = (data: Record<string, Session>) => {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(data, null, 2));
};

export const saveSession = (sessionId: string, messages: StoredMessage[]) => {
  const history = loadHistory();
  history[sessionId] = {
    sessionId,
    title: messages[0]?.content?.slice(0, 40) || "New Chat",
    createdAt: history[sessionId]?.createdAt || new Date().toISOString(),
    messages,
  };
  saveHistory(history);
};

export const getAllSessions = (): Session[] => {
  const history = loadHistory();
  return Object.values(history).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getSession = (sessionId: string): Session | null => {
  const history = loadHistory();
  return history[sessionId] || null;
};

export const deleteSession = (sessionId: string) => {
  const history = loadHistory();
  delete history[sessionId];
  saveHistory(history);
};