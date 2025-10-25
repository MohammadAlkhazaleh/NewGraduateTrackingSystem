import { Router } from "express";
import ctrlJobs from "../controllers/ctrlJobs.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import validateBody from "../middleware/validateBody.js";
import validateBody_Patch from "../middleware/validateBody_Patch.js";

const router = Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles(1, 2),
  ctrlJobs.GetJobs
);

router.delete(
  "/:jobId",
  authenticateToken,
  authorizeRoles(1, 2),
  ctrlJobs.DeleteJob
);

router.patch(
  "/:jobId",
  authenticateToken,
  authorizeRoles(1, 2),
  validateBody_Patch.validateJobPatch,
  ctrlJobs.UpdateJob
);
router.put(
  "/:jobId",
  authenticateToken,
  authorizeRoles(1),
  validateBody.validateJobBody_ByUser,
  ctrlJobs.UpdateJob
);


router.post(
  "/",
  authenticateToken,
  authorizeRoles(1),
  validateBody.validateJobBody_ByUser,
  ctrlJobs.AddJob
);

router.post(
  "/workForNotExistJob",
  authenticateToken,
  authorizeRoles(1, 2),
  //validateBody.validateCombinedAddJob_EmpInfo_ForNotExistJobSchemaData,
  // validateBody.validateJobBody_ByGraduate,
  // validateBody.validateEmploymentInfo_workForNotExistJob,
  ctrlJobs.workForNotExistJob
);

router.post(
  "/workForExistJob",
  authenticateToken,
  authorizeRoles(1, 2),
  validateBody.validateEmploymentInfo_workForExistJob,
  ctrlJobs.workForExistJob
);

router.post(
  "/applyforExistJob/:jobId",
  authenticateToken,
  authorizeRoles(1, 2),
  //validateBody.validateEmploymentInfo_apply,
  ctrlJobs.applyForExistJob
);

router.get("/currentJob",
  authenticateToken,
  authorizeRoles(1,2),
  ctrlJobs.getCurrentJob);
export default router;
