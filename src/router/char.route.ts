import express from "express";
import { consumechat } from "../controller/chat.comtroller.js";
const router=express.Router();

router.post("/chat",consumechat);

export default router;