import express from "express";
import { getAllSessions, getSession, deleteSession } from "../memory/conversationHistory.js";

const router = express.Router();

router.get("/history", (req, res) => {
  return res.json(getAllSessions());
});

router.get("/history/:sessionId", (req, res) => {
  const session = getSession(req.params.sessionId);
  if (!session) return res.status(404).json({ error: "Session not found" });
  return res.json(session);
});

router.delete("/history/:sessionId", (req, res) => {
  deleteSession(req.params.sessionId);
  return res.json({ message: "Session deleted" });
});

export default router;