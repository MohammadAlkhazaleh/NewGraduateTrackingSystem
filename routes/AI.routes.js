import express from "express";
import { askAI } from "../controllers/ctrlAI.js";
const router = express.Router();

router.post("/", askAI);

export default router;