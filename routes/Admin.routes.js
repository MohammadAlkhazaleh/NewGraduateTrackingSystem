import { getAdmins } from "../controllers/ctrlAdmin.js";
import { Router } from "express";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import validateBody from "../middleware/validateBody.js";
import validateBody_Patch from "../middleware/validateBody_Patch.js";

const router = Router();


router.get("/", authenticateToken, authorizeRoles("admin"), getAdmins);
export default router;