import Joi from 'joi';
import { logAction } from '../utils/logger.js';

// ================== User Patch Schema ==================
const userPatchSchema = Joi.object({
  firstName: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'First name cannot be empty.'
  }),
  lastName: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'Last name cannot be empty.'
  }),
  nationalId: Joi.string().length(10).pattern(/^\d+$/).optional().messages({
    'string.length': 'Valid national ID is required (10 digits).',
    'string.pattern.base': 'National ID must contain only digits.'
  }),
  phoneNumber: Joi.string().pattern(/^(076|077|078|079)[0-9]{7}$/).optional().messages({
    'string.pattern.base': 'Phone number must start with 076, 077, 078, 079 and contain 10 digits.'
  }),
  password: Joi.string().min(6).optional().messages({
    'string.min': 'Password must be at least 6 characters long.'
  }),
});

const validateUserPatch = (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    logAction({
      level: "warn",
      action: "validateUserPatch",
      status: "fail",
      message: "No fields provided for update",
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id
    });
    return res.status(400).json({ error: "No fields provided for update." });
  }

  const { error } = userPatchSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map(d => d.message);
    logAction({
      level: "warn",
      action: "validateUserPatch",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id
    });
    return res.status(400).json({ errors });
  }

  logAction({
    level: "info",
    action: "validateUserPatch",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id
  });

  next();
};

// ================== Graduate Patch Schema ==================
const GraduatePatchSchema = Joi.object({
  batchNumber: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'batchNumber cannot be empty.'
  }),
  userId: Joi.number().positive().optional().messages({
    'number.base': 'Valid user ID is required.',
    'number.positive': 'Valid user ID is required.'
  }),
  institute: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'institute cannot be empty.'
  }),
  phoneNumber: Joi.string().pattern(/^(076|077|078|079)[0-9]{7}$/).optional().messages({
    'string.pattern.base': 'Phone number must start with 076, 077, 078, 079 and contain 10 digits.'
  }),
  major: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'major cannot be empty.'
  }),
  age: Joi.number().positive().optional().messages({
    'number.base': 'Valid age is required.',
    'number.positive': 'Valid age is required.'
  }),
  region: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'region cannot be empty.'
  }),
  Status: Joi.string().trim().valid("موظف", "عمل حر", "يبحث عن عمل").optional().messages({
    'any.only': 'Valid status is required (موظف | عمل حر | يبحث عن عمل).',
  }),
  graduationDate: Joi.string()
    .pattern(/^((0?[1-9]|[12][0-9]|3[01])[-\/](0?[1-9]|1[0-2])[-\/]\d{4}|\d{4}[-\/](0?[1-9]|1[0-2])[-\/](0?[1-9]|[12][0-9]|3[01]))$/)
    .optional()
    .messages({
      'string.pattern.base': 'Valid graduation date is required (formats: DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, YYYY/MM/DD).',
    }),
  SocialSecurityNumber: Joi.string().trim().min(1).optional().messages({
    'string.empty': 'Valid social security number is required.'
  })
});

const validateGraduatePatch = (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    logAction({
      level: "warn",
      action: "validateGraduatePatch",
      status: "fail",
      message: "No fields provided for update",
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id
    });
    return res.status(400).json({ error: "No fields provided for update." });
  }

  const { error } = GraduatePatchSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map(d => d.message);
    logAction({
      level: "warn",
      action: "validateGraduatePatch",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id
    });
    return res.status(400).json({ errors });
  }

  logAction({
    level: "info",
    action: "validateGraduatePatch",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id
  });

  next();
};

// ================== Job Patch Schema ==================
const JobPatchSchema = Joi.object({
  title: Joi.string().trim().min(1).optional(),
  description: Joi.string().trim().min(1).optional(),
  location: Joi.string().trim().min(1).optional(),
  salary: Joi.string().trim().optional(),
  employer: Joi.string().trim().min(1).optional(),
  priority: Joi.string().valid("عاجل", "مميزة").allow("").optional(),
  requirements: Joi.string().trim().optional(),
  jobType: Joi.string().valid("دوام كامل", "دوام جزئي", "عن بعد").optional(),
  userId: Joi.number().positive().optional(),
  postDate: Joi.string()
    .pattern(/^((0?[1-9]|[12][0-9]|3[01])[-\/](0?[1-9]|1[0-2])[-\/]\d{4}|\d{4}[-\/](0?[1-9]|1[0-2])[-\/](0?[1-9]|[12][0-9]|3[01]))$/)
    .optional()
    .messages({
      "string.pattern.base":
        "Valid post date is required (formats: DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, YYYY/MM/DD)."
    })
});

const validateJobPatch = (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    logAction({
      level: "warn",
      action: "validateJobPatch",
      status: "fail",
      message: "No fields provided for update",
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id
    });
    return res.status(400).json({ error: "No fields provided for update." });
  }

  const { error } = JobPatchSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map(d => d.message);
    logAction({
      level: "warn",
      action: "validateJobPatch",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id
    });
    return res.status(400).json({ errors });
  }

  logAction({
    level: "info",
    action: "validateJobPatch",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id
  });

  next();
};

export default { validateUserPatch, validateGraduatePatch, validateJobPatch };
