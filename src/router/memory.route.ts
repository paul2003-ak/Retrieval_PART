import express from "express";
import { getHistory, clearHistory } from "../memory/conversationMemory.js";
const router = express.Router();

router.get("/memory/:sessionId", (req, res) => {
  const history = getHistory(req.params.sessionId);
  return res.json({ memory: history });
});

router.delete("/memory/:sessionId", (req, res) => {
  clearHistory(req.params.sessionId);
  return res.json({ message: "Memory cleared" });
});

export default router;