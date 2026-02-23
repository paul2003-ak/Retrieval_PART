import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";
import { TaskType } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

export const getVectorStore = async () => {
    const embeddings = new GoogleGenerativeAIEmbeddings({
        model: "gemini-embedding-001",
        taskType: TaskType.RETRIEVAL_QUERY, // ← RETRIEVAL_QUERY for searching
        apiKey: process.env.GOOGLE_API_KEY as string,
    });

    const pinecone = new PineconeClient({
        apiKey: process.env.PINECONE_API_KEY as string,
    });

    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX as string);

    return PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex: pineconeIndex as any,
        maxConcurrency: 5,
    });
};