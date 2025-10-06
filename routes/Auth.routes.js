import { Router } from "express";
import validateBody from "../middleware/validateBody.js";
import { loginLimiter } from "../middleware/attacks.js";
import ctrlAuth from "../controllers/ctrlAuth.js";

const router = Router();

router.post(
  "/login",
/*loginLimiter*/
  validateBody.validateLogin,
  ctrlAuth.login
);

export default router;
