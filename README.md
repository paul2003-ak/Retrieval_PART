User Question
      │
      ▼
 classifyQuery()  ──► LLM decides: "websearch" or "vectordb"
      │
      ├── "websearch" ──► websearch(query) ──► Tavily results
      │
      └── "vectordb" ──► vectorStore.similaritySearch() ──► PDF chunks
                │
                ▼
         Final LLM Answer (with context injected)




Here's the complete flow so you can see how everything connects:
```
POST /chat  { message: "..." }
        │
        ▼
  consumechat()          ← controller (handles HTTP req/res + errors)
        │
        ▼
    main(message)        ← entry point in chat.ts
        │
        ▼
classifyQueryMiddleware() ← classifies: "websearch" | "vectordb"
        │
        ▼
     chat()              ← fetches context + calls LLM
        │
        ├── websearch()       (if websearch)
        └── vectorStore()     (if vectordb)
        │
        ▼
  res.json({ reply })    ← back to controller