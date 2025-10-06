import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../models/User.js";
import { logAction } from "../utils/logger.js"; // استخدام logAction بدل logger مباشرة

dotenv.config();

const login = async (req, res) => {
  try {
    const { phoneNumber, nationalId, password } = req.body;

    if (!password) {
      logAction({
        level: "warn",
        action: "login",
        status: "fail",
        message: "Password not provided",
        ip: req.ip,
        userAgent: req.headers["user-agent"],
      });
      return res.status(400).json({ message: "Password is required." });
    }

    let user;
    if (phoneNumber) {
     // user = await User.scope(null).findOne({ where: { phoneNumber } });
      user = await User.scope('withPassword').findOne({ where: { phoneNumber } });
      console.log("User found:", user);
    } else if (nationalId) {
      user = await User.scope('withPassword').findOne({ where: { nationalId } });
     // user = await User.scope(null).findOne({ where: { nationalId } });
      console.log("User found:", user);
    }

    if (!user) {
      logAction({
        level: "warn",
        action: "login",
        status: "fail",
        message: `User not found (phoneNumber: ${phoneNumber || "N/A"}, nationalId: ${nationalId || "N/A"})`,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
      });
      return res.status(400).json({ message: "Login failed, please try again!" });
    }

    const passwordMatch = await user.checkPassword(password);
    if (!passwordMatch) {
      logAction({
        level: "warn",
        action: "login",
        status: "fail",
        message: `Incorrect password for userId: ${user.userId}`,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        userId: user.userId,
      });
      return res.status(401).json({ message: "Login failed, please try again!" });
    }

    const token = jwt.sign(
      { id: user.userId, roleId: user.roleId },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    logAction({
      level: "info",
      action: "login",
      status: "success",
      message: `Login successful for userId: ${user.userId}, roleId: ${user.roleId}`,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: user.userId,
    });

    res.status(200).json({
      message: "Logged in successfully!",
      token,
    });
  } catch (err) {
    logAction({
      level: "error",
      action: "login",
      status: "fail",
      message: `Login error: ${err.message}`,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });
    res.status(500).json({ message: err.message });
  }
};

export default { login };
