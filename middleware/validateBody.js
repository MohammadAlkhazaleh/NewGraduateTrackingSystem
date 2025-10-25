import Joi from "joi";
import { logAction } from "../utils/logger.js";

// ================== User ==================
// const userSchema = Joi.object({
//   firstName: Joi.string().trim().min(1).required().messages({
//     "string.empty": "First name is required.",
//     "any.required": "First name is required.",
//   }),
//   lastName: Joi.string().trim().min(1).required().messages({
//     "string.empty": "Last name is required.",
//     "any.required": "Last name is required.",
//   }),
//   nationalId: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
//     "string.empty": "Valid national ID is required (10 digits).",
//     "string.pattern.base": "Valid national ID is required (10 digits).",
//     "any.required": "National ID is required.",
//   }),
//   phoneNumber: Joi.string().pattern(/^(077|078|079)[0-9]{7}$/).required().messages({
//     "string.empty": "Valid phone number is required (at least 10 digits).",
//     "string.pattern.base": "Valid phone number is required (at least 10 digits).",
//     "any.required": "Phone number is required.",
//   }),
//   password: Joi.string().min(6).required().messages({
//     "string.min": "Password must be at least 6 characters long.",
//     "any.required": "Password is required.",
//   }),
//   roleId: Joi.number().valid(1, 2).required().messages({
//     "any.only": "Role ID must be one of the following values: 1 (Admin), 2 (Graduate).",
//     "any.required": "Role ID is required.",
//   }),
// });

// export const validateUserBody = (req, res, next) => {
//   const { error } = userSchema.validate(req.body, { abortEarly: false });

//   if (error) {
//     const errors = error.details.map((d) => d.message);
//     logAction({
//       level: "warn",
//       action: "validateUserBody",
//       status: "fail",
//       message: "Validation failed",
//       meta: { errors },
//       ip: req.ip,
//       userAgent: req.headers["user-agent"],
//       userId: req.user?.id,
//     });
//     return res.status(400).json({ errors });
//   }

//   logAction({
//     level: "info",
//     action: "validateUserBody",
//     status: "success",
//     message: "Validation passed",
//     ip: req.ip,
//     userAgent: req.headers["user-agent"],
//     userId: req.user?.id,
//   });

//   next();
// };

// // ================== Graduate ==================
// const graduateSchema = Joi.object({
//   batchNumber: Joi.string().trim().required().messages({
//     "string.empty": "Batch number is required.",
//     "any.required": "Batch number is required.",
//   }),
//   userId: Joi.number().integer().required().messages({
//   "number.base": "User ID must be a number.",
//   "any.required": "User ID is required.",
// }),
//   institute: Joi.string().trim().required().messages({
//     "string.empty": "Institute is required.",
//     "any.required": "Institute is required.",
//   }),
//   major: Joi.string().trim().required().messages({
//     "string.empty": "Major is required.",
//     "any.required": "Major is required.",
//   }),
//    birthDate: Joi.date()
//     .less('now') 
//     .required()
//     .messages({
//       "date.base": "Valid birth date is required.",
//       "date.less": "Birth date cannot be in the future.",
//       "any.required": "Birth date is required.",
//     }),
//   region: Joi.string().trim().required().messages({
//     "string.empty": "Region is required.",
//     "any.required": "Region is required.",
//   }),
//   graduationDate: Joi.date().less("now").min("1900-01-01").required().messages({
//     "date.base": "Invalid graduation date format.",
//     "date.less": "Graduation date cannot be in the future.",
//     "date.min": "Graduation date is too old.",
//     "any.required": "Graduation date is required.",
//   }),
//   status: Joi.string().trim().valid("يبحث عن عمل", "موظف", "عمل حر").required().messages({
//     "any.only": "Status must be one of: يبحث عن عمل, موظف, عمل حر.",
//     "string.empty": "Status is required.",
//     "any.required": "Status is required.",
//   }),
//   socialSecurityNumber: Joi.string().optional(),
// });

// export const validateGraduateBody = (req, res, next) => {
//   const { error } = graduateSchema.validate(req.body, { abortEarly: false });

//   if (error) {
//     const errors = error.details.map((d) => d.message);
//     logAction({
//       level: "warn",
//       action: "validateGraduateBody",
//       status: "fail",
//       message: "Validation failed",
//       meta: { errors },
//       ip: req.ip,
//       userAgent: req.headers["user-agent"],
//       userId: req.user?.id,
//     });
//     return res.status(400).json({ errors });
//   }

//   logAction({
//     level: "info",
//     action: "validateGraduateBody",
//     status: "success",
//     message: "Validation passed",
//     ip: req.ip,
//     userAgent: req.headers["user-agent"],
//     userId: req.user?.id,
//   });

//   next();
// };


// ================== User + Graduate Schema ==================
const combinedSchema = Joi.object({
  // ---------- User ----------
  firstName: Joi.string().trim().min(1).required().messages({
    "string.empty": "First name is required.",
    "any.required": "First name is required.",
  }),
  lastName: Joi.string().trim().min(1).required().messages({
    "string.empty": "Last name is required.",
    "any.required": "Last name is required.",
  }),
  nationalId: Joi.string().pattern(/^[0-9]{10}$/).required().messages({
    "string.empty": "Valid national ID is required (10 digits).",
    "string.pattern.base": "Valid national ID is required (10 digits).",
    "any.required": "National ID is required.",
  }),
  phoneNumber: Joi.string().pattern(/^(077|078|079)[0-9]{7}$/).required().messages({
    "string.empty": "Valid phone number is required (at least 10 digits).",
    "string.pattern.base": "Valid phone number is required (at least 10 digits).",
    "any.required": "Phone number is required.",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "Password must be at least 6 characters long.",
    "any.required": "Password is required.",
  }),
  roleId: Joi.number().valid(1, 2).required().messages({
    "any.only": "Role ID must be one of the following values: 1 (Admin), 2 (Graduate).",
    "any.required": "Role ID is required.",
  }),

  // ---------- Graduate ----------
  batchNumber: Joi.string().trim().required().messages({
    "string.empty": "Batch number is required.",
    "any.required": "Batch number is required.",
  }),
  institute: Joi.string().trim().required().messages({
    "string.empty": "Institute is required.",
    "any.required": "Institute is required.",
  }),
  major: Joi.string().trim().required().messages({
    "string.empty": "Major is required.",
    "any.required": "Major is required.",
  }),
  birthDate: Joi.date()
    .less("now")
    .required()
    .messages({
      "date.base": "Valid birth date is required.",
      "date.less": "Birth date cannot be in the future.",
      "any.required": "Birth date is required.",
    }),
  region: Joi.string().trim().required().messages({
    "string.empty": "Region is required.",
    "any.required": "Region is required.",
  }),
  graduationDate: Joi.date().less("now").min("1900-01-01").required().messages({
    "date.base": "Invalid graduation date format.",
    "date.less": "Graduation date cannot be in the future.",
    "date.min": "Graduation date is too old.",
    "any.required": "Graduation date is required.",
  }),
  status: Joi.string().trim().valid("يبحث عن عمل", "موظف", "عمل حر").required().messages({
    "any.only": "Status must be one of: يبحث عن عمل, موظف, عمل حر.",
    "string.empty": "Status is required.",
    "any.required": "Status is required.",
  }),
  socialSecurityNumber: Joi.string().optional(),
});

export const validateUserAndGraduateBody = (req, res, next) => {
  const { error } = combinedSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((d) => d.message);

    logAction({
      level: "warn",
      action: "validateUserAndGraduateBody",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id,
    });

    return res.status(400).json({ errors });
  }

  logAction({
    level: "info",
    action: "validateUserAndGraduateBody",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id,
  });

  next();
};

// ================== Job By User ==================
const jobSchemaByUser = Joi.object({
  title: Joi.string().trim().required(),
  employer: Joi.string().trim().required(),
  requirements: Joi.string().trim().required(),
  jobType: Joi.string().trim().valid(
    "دوام كامل 40ساعة اسبوعيا",
    "دوام جزئي 20 ساعه اسبوعيا",
    "دوام مرن",
    "عمل عن بعد"
  ).required(),
  description: Joi.string().allow("").optional(),
  location: Joi.string().allow("").optional(),
  salary: Joi.number().optional(),
  priority: Joi.string().trim().valid("مميزة", "عاجل").optional(),
  postDate: Joi.date().optional(),
  applicationDeadLine: Joi.date().optional().allow(null),
  status: Joi.string().trim().valid("مفتوحة", "مغلقة").optional(),
  companyURL: Joi.string().trim().allow("").optional()
}).unknown(true);


export const validateJobBody_ByUser = (req, res, next) => {
  console.log(req.body);
  const { error } = jobSchemaByUser.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message);
    logAction({
      level: "warn",
      action: "validateJobBody_ByUser",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id,
    });
    return res.status(400).json({ errors });
  }

  logAction({
    level: "info",
    action: "validateJobBody_ByUser",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id,
  });

  next();
};

// ================== Job By Graduate ==================
// const jobSchema = Joi.object({
//   title: Joi.string().trim().required(),
//   description: Joi.string().allow("").optional(),
//   location: Joi.string().allow("").optional(),
//   salary: Joi.number().optional(),
//   employer: Joi.string().trim().required(),
//   priority: Joi.string().allow("").optional(),
//   requirements: Joi.string().allow("").optional(),
//   jobType: Joi.string().trim().valid(
//     "دوام كامل 40ساعة اسبوعيا",
//     "دوام جزئي 20 ساعه اسبوعيا",
//     "دوام مرن",
//     "عمل عن بعد"
//   ).optional(),
//   postDate: Joi.date().optional(),
// });

// export const validateJobBody_ByGraduate = (req, res, next) => {
//   const { error } = jobSchema.validate(req.body, { abortEarly: false });
//   if (error) {
//     const errors = error.details.map((d) => d.message);
//     logAction({
//       level: "warn",
//       action: "validateJobBody_ByGraduate",
//       status: "fail",
//       message: "Validation failed",
//       meta: { errors },
//       ip: req.ip,
//       userAgent: req.headers["user-agent"],
//       userId: req.user?.id,
//     });
//     return res.status(400).json({ errors });
//   }

//   logAction({
//     level: "info",
//     action: "validateJobBody_ByGraduate",
//     status: "success",
//     message: "Validation passed",
//     ip: req.ip,
//     userAgent: req.headers["user-agent"],
//     userId: req.user?.id,
//   });

//   next();
// };

// ================== Employment Info ==================
const employmentInfoSchema = Joi.object({
  jobId: Joi.number().required(),
  orderProgressStatus: Joi.number().valid(1).optional(),
  startDate: Joi.date().optional().allow(null),
  endDate: Joi.date().optional().allow(null),
});

export const validateEmploymentInfo_apply = (req, res, next) => {
  // دمج params مع body حتى لو أحدهم ناقص
  const dataToValidate = { ...req.params, ...req.body };
  const { error } = employmentInfoSchema.validate(dataToValidate, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message);
    logAction({
      level: "warn",
      action: "validateEmploymentInfo_apply",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id,
    });
    return res.status(400).json({ errors });
  }
  logAction({
    level: "info",
    action: "validateEmploymentInfo_apply",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id,
  });
  next();
};
// ================== Employment Info Work Existing Job ==================
const employmentInfoExistJobSchema = Joi.object({
  startDate: Joi.date().required(),
  jobId: Joi.number().required(),
  orderProgressStatus: Joi.number().valid(2).required(),
  endDate: Joi.date().optional().allow(null),
});

export const validateEmploymentInfo_workForExistJob = (req, res, next) => {
  const { error } = employmentInfoExistJobSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((d) => d.message);
    logAction({
      level: "warn",
      action: "validateEmploymentInfo_workForExistJob",
      status: "fail",
      message: "Validation failed",
      meta: { errors },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id,
    });
    return res.status(400).json({ errors });
  }

  logAction({
    level: "info",
    action: "validateEmploymentInfo_workForExistJob",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id,
  });

  next();
};

// ================== Employment Info Work Not Existing Job ==================
// const employmentInfoNotExistJobSchema = Joi.object({
//   StartDate: Joi.date().required(),
//   OrderProgressStatus: Joi.number().valid(2).required(),
//   EndDate: Joi.date().optional().allow(null),
// });

// export const validateEmploymentInfo_workForNotExistJob = (req, res, next) => {
//   const { error } = employmentInfoNotExistJobSchema.validate(req.body, { abortEarly: false });
//   if (error) {
//     const errors = error.details.map((d) => d.message);
//     logAction({
//       level: "warn",
//       action: "validateEmploymentInfo_workForNotExistJob",
//       status: "fail",
//       message: "Validation failed",
//       meta: { errors },
//       ip: req.ip,
//       userAgent: req.headers["user-agent"],
//       userId: req.user?.id,
//     });
//     return res.status(400).json({ errors });
//   }

//   logAction({
//     level: "info",
//     action: "validateEmploymentInfo_workForNotExistJob",
//     status: "success",
//     message: "Validation passed",
//     ip: req.ip,
//     userAgent: req.headers["user-agent"],
//     userId: req.user?.id,
//   });

//   next();
// };
const combinedAddJob_EmpInfo_ForNotExistJobSchema = Joi.object({
  title: Joi.string().trim().required(),
  requirements: Joi.string().allow("").optional(),
  salary: Joi.number().optional(),
  employer: Joi.string().trim().required(),
  jobType: Joi.string().trim().valid(
    "دوام كامل 40ساعة اسبوعيا",
    "دوام جزئي 20 ساعه اسبوعيا",
    "دوام مرن",
    "عمل عن بعد"
  ).optional(),
  startDate: Joi.date().required(),
  orderProgressStatus: Joi.number().valid(2).required(),
  endDate: Joi.date().optional().allow(null),
  companyUrl: Joi.string().uri().optional().allow(""),
});
export const validateCombinedAddJob_EmpInfo_ForNotExistJobSchemaData = (req, res, next) => {
  const { error } = combinedAddJob_EmpInfo_ForNotExistJobSchema.validate(req.body, { abortEarly: false });
  if (error) return res.status(400).json({ errors: error.details.map(d => d.message) });
  next();
};

// ================== Login ==================
export const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    password: Joi.string().min(8).required(),
    phoneNumber: Joi.string().pattern(/^\d{10,15}$/).optional(),
    nationalId: Joi.string().pattern(/^\d+$/).optional(),
  }).or("phoneNumber", "nationalId");

  const { error } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const message = error.details.map((d) => d.message);
    logAction({
      level: "warn",
      action: "validateLogin",
      status: "fail",
      message: "Validation failed",
      meta: { errors: message },
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      userId: req.user?.id,
    });
    return res.status(400).json({ errors: message });
  }

  logAction({
    level: "info",
    action: "validateLogin",
    status: "success",
    message: "Validation passed",
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    userId: req.user?.id,
  });

  next();
};
// const nationalIdSchema = Joi.object({
//   nationalId: Joi.string()
//     .length(10)      // طول الـ nationalId 10 أحرف
//     .pattern(/^\d+$/) // يجب أن يكون أرقام فقط
//     .required(),
// });


// export const validateNationalId = (req, res, next) => {
//   const { error } = nationalIdSchema.validate(req.params);
//   if (error) {
//     return res.status(400).json({ error: error.details[0].message });
//   }
//   next();
// };
export default {
  // validateUserBody,
  // validateGraduateBody,
  //validateJobBody_ByGraduate,
  validateJobBody_ByUser,
  validateEmploymentInfo_apply,
  validateEmploymentInfo_workForExistJob,
  //validateEmploymentInfo_workForNotExistJob,
  validateCombinedAddJob_EmpInfo_ForNotExistJobSchemaData,
  validateLogin,
  validateUserAndGraduateBody,
 // validateNationalId
};
