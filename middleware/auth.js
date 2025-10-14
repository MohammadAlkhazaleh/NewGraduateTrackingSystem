import jwt from "jsonwebtoken";
import { logAction } from "../utils/logger.js"; // استدعاء الـ helper

export const authenticateToken = async (req, res, next) => {
  
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
console.log(token);
  if (!token) {
    logAction({
      level: "warn",
      action: "authenticateToken",
      status: "fail",
      message: "No token provided",
      ip: req.ip,
      userAgent: req.headers["user-agent"]
    });
    return res.status(401).json({ message: "No token provided." });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    logAction({
      level: "info",
      action: "authenticateToken",
      status: "success",
      message: "Token verified successfully",
      userId: req.user.id,
      roleId: req.user.roleId,
      ip: req.ip,
      userAgent: req.headers["user-agent"]
    });
    next();
  } catch (err) {
    logAction({
      level: "error",
      action: "authenticateToken",
      status: "fail",
      message: `Token verification failed: ${err.message}`,
      ip: req.ip,
      userAgent: req.headers["user-agent"]
    });
    res.status(500).json({ message: "Invalid or expired token." });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      logAction({
        level: "warn",
        action: "authorizeRoles",
        status: "fail",
        message: "User not authenticated",
        ip: req.ip,
        userAgent: req.headers["user-agent"]
      });
      return res.status(401).json({ message: "Not authenticated." });
    }

    const userRole = req.user.roleId;
    if (!allowedRoles.includes(userRole)) {
      logAction({
        level: "warn",
        action: "authorizeRoles",
        userId: req.user.id,
        roleId: userRole,
        status: "fail",
        message: "User tried to access a restricted route",
        ip: req.ip,
        userAgent: req.headers["user-agent"]
      });
      return res.status(403).json({ message: "Access denied." });
    }

    logAction({
      level: "info",
      action: "authorizeRoles",
      userId: req.user.id,
      roleId: userRole,
      status: "success",
      message: "User authorized successfully",
      ip: req.ip,
      userAgent: req.headers["user-agent"]
    });

    next();
  };
};
