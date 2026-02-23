import type { Request, Response } from "express";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export type querytype="websearch"|"vectordb"|"general";

export interface ClassifiedQuery{
    usermessage:string;
    queryType:querytype;
}

export const classifyQueryMiddleware = async (usermessage: string, next: (query: ClassifiedQuery) => Promise<any>) => {
    try {
        const response = await groq.chat.completions.create({
            messages: [
        {
            role: "system",
            content: `You are a legal query classifier.
            Classify the user's question into:
            - "vectordb": IF the question mentions Sections, Acts, Articles, Penalties, or specific legal scenarios (e.g., "factory emits pollutants").
            - "websearch": IF the question is about current news, today's date, or real-time updates.
            - "general": ONLY for greetings or basic "Who are you?" questions.

            CRITICAL: If the user asks about a law or a legal problem, ALWAYS choose "vectordb".
            Reply with ONLY one word.`
        },
        { role: "user", content: usermessage },
    ],
            model: "llama-3.3-70b-versatile", // Use a stronger model for better classification
        });


        const raw=response.choices[0]?.message?.content?.trim().toLowerCase(); 

        let queryType:querytype;
        if(raw==="websearch"){
            queryType="websearch";
        }
        else if(raw==="vectordb"){
            queryType="vectordb";
        }
        else{
            queryType="general";
        }
        
        console.log(`🔍 Classified as: ${queryType}`);

        return await next({usermessage,queryType});

    } catch (error) {
        console.log(error);
    }
}