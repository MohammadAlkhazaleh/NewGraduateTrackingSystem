import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15*60*1000,
  max: 5, // فقط 5 محاولات كل 15 دقيقة
  handler: (req, res) => res.status(429).json({ message: "محاولات كثيرة، انتظر 15 دقيقة" })
});

