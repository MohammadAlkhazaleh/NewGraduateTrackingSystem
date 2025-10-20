import express from "express";
import ctrlCounts from "../controllers/ctrlCounts.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// عدد الوظائف حسب إقليم المستخدم
router.get(
  "/jobs/region",
  authenticateToken,
  authorizeRoles(1, 2),
  ctrlCounts.getJobCountsAtYourRegion
);

//عدد الخريجين في إقليم المستخدم
router.get(
  "/graduates/region",
  authenticateToken,
  authorizeRoles(1, 2),
  ctrlCounts.getGraduatesCountsAtYourRegion
);

// نسبة التوظيف لكل دفعة في إقليم المستخدم وتخصصه
router.get(
  "/graduates/employed-per-batch",
  authenticateToken,
  authorizeRoles(1, 2),
  ctrlCounts.NumberOfEmployedPerBatchAtYourRegion
);
router.get("/jobCountsForUserRegion",
  authenticateToken,
  authorizeRoles(1,2),
  ctrlCounts.getJobCountsAtYourRegion
);

router.get(
  "/graduates/stats",
  authenticateToken,
  authorizeRoles(1),
  ctrlCounts.getGraduateStats
);

export default router;
