import type { Request, Response } from "express";
import { main } from "../chat.js";
import { v4 as uuidv4 } from "uuid"; // npm install uuid @types/uuid


export const consumechat=async(req:Request,res:Response)=>{
    try {
        const {message,sessionId}=req.body;
        if(!message){
            return res.status(400).json("message is required");
        }

        // Fix: Explicitly check for "null" or "undefined" strings from frontend
        const isNewSession = !sessionId || sessionId === "null" || sessionId === "undefined";
        const resolvedSessionId = isNewSession ? uuidv4() : sessionId;

        console.log(`--- Request for Session: ${resolvedSessionId} ---`);

        const result=await main(message, resolvedSessionId);

        // Ensure result exists before sending
        if (!result) throw new Error("Chat engine failed to return a result");

        return res.status(200).json({
            reply: result.reply,       // ← split reply and source
            source: result.source,     // ← "websearch" | "vectordb" | "general"
            sessionId: resolvedSessionId   // ✅ send back so frontend stores it
        });
        
    } catch (error) {
        console.log(error);
        return res.status(500).json(error);
    }
}