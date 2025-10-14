import express from "express";
import ctrlEmploymentInfo from "../controllers/ctrlEmploymentInfo.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import validateBody from "../middleware/validateBody.js";
import validateBody_Patch from "../middleware/validateBody_Patch.js";

const router = express.Router();
router.get(
  "/getEmploymentInfos",
  authenticateToken,
  authorizeRoles(1, 2),
  ctrlEmploymentInfo.getEmploymentInfos
);

export default router;