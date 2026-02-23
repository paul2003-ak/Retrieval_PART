import express from "express";
import multer from "multer";
import { uploadPDF } from "../controller/upload.controller.js";

const upload = multer({ dest: "uploads/" });
const router=express.Router();
router.post("/upload", upload.single("pdf"), uploadPDF);

export default router;