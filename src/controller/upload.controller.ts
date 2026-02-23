import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import dotenv from "dotenv";
dotenv.config();
import type { Request, Response } from "express";
import fs from "fs";

//GEMINI - FREE
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

const embeddings = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001", // 3072 dimensions
    taskType: TaskType.RETRIEVAL_DOCUMENT,
    apiKey: process.env.GOOGLE_API_KEY as string,
});


//pinecone connection
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";

const pinecone = new PineconeClient({
    apiKey: process.env.PINECONE_API_KEY as string,
});

const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX as string);

const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex: pineconeIndex as any,
    maxConcurrency: 5,
});



const indexTheDocument = async (filepath: string) => {
    //1st load pdf
    const loader = new PDFLoader(filepath, { splitPages: false });//splitPages works-> 9 pages convert into 1 page 

    const docs = await loader.load();


    //2nd split pdf
    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
    });

    const allSplits = await textSplitter.splitDocuments(docs);


    //3rd embedding the all chunks and store into vector DB
    try {
        await vectorStore.addDocuments(allSplits);
        return allSplits.length; // return chunk count
    } catch (error) {
        console.log("Embedding error", error);
    }
};



export const uploadPDF = async (req: Request, res: Response) => {
    const filepath = req.file?.path;

    try {
        if (!filepath) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const chunkCount = await indexTheDocument(filepath);

        return res.status(200).json({
            message: "PDF uploaded and indexed successfully",
            chunks: chunkCount,
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Uploading PDF failed", error });

    } finally {
        // ✅ ALWAYS clean up temp file whether success or failure
        if (filepath && fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
        }
    }
};