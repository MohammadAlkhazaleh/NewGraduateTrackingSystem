import winston from "winston";
import path from "path";

// إعداد الصيغ المختلفة للملفات
const logDir = "logs"; // المجلد اللي بدك تخزن فيه السجلات
const options = {
  file: {
    level: "info",
    filename: path.join(logDir, "app.log"),
    handleExceptions: true,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    maxsize: 5242880, // 5MB
    maxFiles: 5
  },
  errorFile: {
    level: "error",
    filename: path.join(logDir, "error.log"),
    handleExceptions: true,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    maxsize: 5242880,
    maxFiles: 5
  },
  console: {
    level: "debug",
    handleExceptions: true,
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }
};

const logger = winston.createLogger({
  transports: [
    new winston.transports.File(options.file),
    new winston.transports.File(options.errorFile),
    new winston.transports.Console(options.console)
  ],
  exitOnError: false
});


export const logAction = ({
  level = "info",       // info / error / debug
  action = "",         // login, updateGraduate, createJob ...
  userId = null,
  roleId = null,
  entityId = null,     // jobId, graduateId, etc.
  status = "success",  // success / fail
  message = "",
  meta = {},           // أي معلومات إضافية
  ip = null,
  userAgent = null
}) => {
  logger.log({
    level,
    timestamp: new Date().toISOString(),
    action,
    userId,
    roleId,
    entityId,
    status,
    message,
    meta,
    ip,
    userAgent
  });
};

export default logger;

