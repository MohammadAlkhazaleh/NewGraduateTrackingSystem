import express from "express";
import { askAI } from "../controllers/ctrlAI.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
const router = express.Router();

router.post(
    "/",
    authenticateToken,
    authorizeRoles(1),
    askAI);

export default router;