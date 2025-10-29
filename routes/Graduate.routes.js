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
  validateBody.validateUserAndGraduateBody,
  ctrlGraduates.createGraduateAndUser
);
router.put(
  "/:nationalId",
  authenticateToken,
  authorizeRoles(1),
  validateBody.validateUserAndGraduateBody,
  ctrlGraduates.updateGraduateAndUser
);

router.delete(
  "/:nationalId",
  authenticateToken,
  authorizeRoles(1),
  validateBody.validateNationalId,
  ctrlGraduates.deleteGraduateAndUser
);

router.patch(
  "/test",
  authenticateToken,
  authorizeRoles(1,2),
  validateBody_Patch.validateGraduatePatch,
  ctrlGraduates.updateGraduateAndUserForPatch
);
router.get(
  "/me",
  authenticateToken,
  authorizeRoles(1,2),
  ctrlGraduates.getGraduateById
);
router.get(
  "/filter",
  authenticateToken,
  authorizeRoles(1),
  
)
export default router;
