import express from "express";
import { Router } from "express";
import ctrlUsers from "../controllers/ctrlUsers.js";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";
import validateBody from "../middleware/validateBody.js";
import validateBody_Patch from "../middleware/validateBody_Patch.js";

const router = Router();

// router.get("/", authenticateToken, authorizeRoles(1), ctrlUsers.getUsers);
// router.get("/:userId", authenticateToken, authorizeRoles(1), ctrlUsers.getUserById);
// router.post("/", authenticateToken, authorizeRoles(1), /*validateBody.validateUserBody*/ ctrlUsers.AddUser);
// router.put("/:userId", authenticateToken, authorizeRoles(1), /*validateBody.validateUserBody*/ ctrlUsers.UpdateUser);
// router.delete("/:userId", authenticateToken, authorizeRoles(1), ctrlUsers.DeleteUser);
// router.patch("/:userId", authenticateToken, authorizeRoles(1), validateBody_Patch.validateUserPatch, ctrlUsers.UpdateUser);

export default router;