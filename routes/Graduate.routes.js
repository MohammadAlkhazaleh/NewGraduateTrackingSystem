import { Router } from "express";
import ctrlGraduates from "../controllers/ctrlGraduates.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import validateBody from "../middleware/validateBody.js";
import validateBody_Patch from "../middleware/validateBody_Patch.js";

const router = Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles(1),
  ctrlGraduates.getGraduates
);

router.post(
  "/",
  authenticateToken,
  authorizeRoles(1),
  validateBody.validateGraduateBody,
  ctrlGraduates.AddGraduate
);

router.put(
  "/:GraduateId",
  authenticateToken,
  authorizeRoles(1),
  validateBody.validateGraduateBody,
  ctrlGraduates.UpdateGraduate
);

router.delete(
  "/:GraduateId",
  authenticateToken,
  authorizeRoles(1),
  ctrlGraduates.DeleteGraduate
);

router.patch(
  "/:GraduateId",
  authenticateToken,
  authorizeRoles(1,2),
  validateBody_Patch.validateGraduatePatch,
  ctrlGraduates.UpdateGraduate
);

router.get(
  "/me",
  authenticateToken,
  authorizeRoles(1,2),
  ctrlGraduates.getGraduateById
);
export default router;
