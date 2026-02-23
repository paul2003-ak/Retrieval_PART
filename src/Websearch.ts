import {tavily} from '@tavily/core'
import dotenv from 'dotenv'
dotenv.config();

const tavilyClient=tavily({
    apiKey:process.env.TAVILY_API_KEY as string,
})

export const websearch=async(query:string)=>{
    const response=await tavilyClient.search(query);
    const finalresult = response.results.map((item) => item.content).join("\n\n"); 
    return finalresult;
}