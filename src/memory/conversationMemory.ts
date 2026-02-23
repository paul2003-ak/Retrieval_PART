import { getSession } from "./conversationHistory.js";

export interface Message {
    role: "user" | "assistant";
    content: string;
}

const memoryStore = new Map<string, Message[]>();

export const getHistory = (sessionId: string): Message[] => {
    // 1. Try RAM first
    const mem = memoryStore.get(sessionId);
    if (mem && mem.length > 0) return mem;

    // 2. Fallback: restore from file
    const session = getSession(sessionId);
    if (session && session.messages.length > 0) {
        // ✅ Filter only valid roles — prevents corrupted history
        const validMessages: Message[] = session.messages
            .filter(m => m.role === "user" || m.role === "assistant")
            .map(m => ({ role: m.role as "user" | "assistant", content: m.content }));

        memoryStore.set(sessionId, validMessages);
        return validMessages;
    }

    return [];
};

export const addToHistory = (sessionId: string, message: Message) => {
    const history = memoryStore.get(sessionId) || [];
    history.push(message);

    // Keep last 20 messages (10 turns)
    if (history.length > 20) history.shift();

    memoryStore.set(sessionId, history);
};

export const clearHistory = (sessionId: string) => {
    memoryStore.delete(sessionId);
};