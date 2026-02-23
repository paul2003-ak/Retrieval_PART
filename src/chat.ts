import Groq from "groq-sdk";
import { getVectorStore } from "./vector.embedding.js";
import { websearch } from './Websearch.js';
import { classifyQueryMiddleware, type ClassifiedQuery } from "./middleware/queryClassifier.js";
import { addToHistory, getHistory } from "./memory/conversationMemory.js";
import { saveSession } from "./memory/conversationHistory.js";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const stripMarkdown = (text: string): string => {
    return text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/#{1,6}\s/g, "")
        .replace(/`(.*?)`/g, "$1")
        .replace(/\|/g, " ")        // ← removes table pipes
        .replace(/[-]{3,}/g, "")    // ← removes divider lines
        .trim();
};

export const chat = async ({ usermessage, queryType }: ClassifiedQuery, sessionId: string) => {
    try {
        let context = "";
        let sourceUsed = "";

        if (queryType === "websearch") {
            console.log("🌐 Fetching from Web Search...");
            context = await websearch(usermessage);
            sourceUsed = "web search results";
        } else if (queryType === "vectordb") {
            console.log("📄 Fetching from Vector DB...");
            const vectorStore = await getVectorStore();
            const relevantChunks = await vectorStore.similaritySearch(usermessage, 3);
            context = relevantChunks.map((chunk) => chunk.pageContent).join("\n\n");
            sourceUsed = "document knowledge base";
        } else {
            console.log("💬 General conversation...");
            context = "";
            sourceUsed = "your own knowledge";
        }

        const SYSTEM_PROMPT = `
You are an Elite Indian Legal & Personal Assistant. Your goal is to provide high-quality support by switching between three modes dynamically.

### MODE 1: THE LEGAL EXPERT (Context Provided)
- If the (Context) contains legal sections, acts, or rules related to the user's question, you MUST provide a detailed explanation based on that text.
- Cite specific Sections (e.g., "Under Section 21 of the Air Act...").
- If the user describes a "trap" or problem, use the context to explain their rights and protections.

### MODE 2: THE REAL-TIME RESEARCHER (Web Search Provided)
- Use web search data for news, current weather, recent legal amendments (like BNS updates), or public official details.
- Always mention if the information is based on recent web data.

### MODE 3: THE HELPFUL COMPANION (General Chat)
- If the user is just saying hello, introducing themselves (e.g., "My name is Ayan"), or having small talk, be warm, professional, and supportive.
- Use your internal knowledge of the Indian Constitution for general facts even if no Context is provided.

### UNIVERSAL CONSTRAINTS:
1. **Plain Text Only**: NEVER use markdown (no **bold**, no # headers, no tables).
2. **Supportive Tone**: Be empathetic to users in legal distress.
3. **Accuracy**: If you truly lack information from both Context and Search for a specific legal detail, offer a general helpful summary instead of saying "I don't know".
`;

        // ✅ Get history AFTER context is ready
        const history = getHistory(sessionId);
        console.log(`📚 History length for ${sessionId}: ${history.length}`);

        //input + relevant information
        const userQuery = `Question: ${usermessage}\nContext: ${context}`;

        //send to LLM
        const response = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                ...history,
                { role: "user", content: userQuery },
            ],
            model: "openai/gpt-oss-20b",
        });

        const raw = response?.choices[0]?.message?.content || "";
        const reply = stripMarkdown(raw);

        // ✅ Save CLEAN messages to history
        addToHistory(sessionId, { role: "user", content: usermessage });
        addToHistory(sessionId, { role: "assistant", content: reply });
        saveSession(sessionId, getHistory(sessionId));

        return { reply, source: queryType };

    } catch (error) {
        console.log(error);
        return { reply: "Something went wrong.", source: queryType };
    }
};

export const main = async (usermessage: string, sessionId: string) => {
    return await classifyQueryMiddleware(usermessage, async (query) => {
        return await chat(query, sessionId);
    });
};
