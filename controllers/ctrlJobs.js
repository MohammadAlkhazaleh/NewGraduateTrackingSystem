import Graduate from "../models/Graduate.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import ctrlEmploymentInfo from "./ctrlEmploymentInfo.js";
import { logAction } from "../utils/logger.js";
import sequelize from "../db.js";
import { Op } from "sequelize";
import EmploymentInfo from "../models/EmploymentInfo.js";

// إضافة وظيفة جديدة
// const AddJob = async (req, res) => {
//   const userId = req.user.id;
//    const { title, description, location, salary, employer, priority, requirements, jobType, postDate } = req.body;
//   try {
   

//     const newJob = await Job.create({
//       title,
//       description,
//       location,
//       salary,
//       employer,
//       priority,
//       requirements,
//       jobType,
//       postDate,
      
//     },{createdBy: userId});

//     logAction({
//       level: "info",
//       action: "createJob",
//       entityId: newJob.id,
//       userId,
//       status: "success",
//       message: "Job created successfully"
//     });

//     res.status(201).json({ newJob });
//     return newJob; // مهم للاستخدام الداخلي
//   } catch (err) {
//     logAction({
//       level: "error",
//       action: "createJob",
//       status: "fail",
//       message: err.message
//     });
//     res.status(500).json({ error: err.message });
//     return null;
//   }
// };

const createJobLogic = async (data, userId, transaction = null) => {
  const {
    title,
    description,
    location,
    salary,
    employer,
    priority,
    requirements,
    jobType,
    postDate,
    applicationDeadline,
    status,
    companyURL,

  } = data;

  const newJob = await Job.create(
    {
      title,
      description,
      location,
      salary,
      employer,
      priority,
      requirements,
      jobType,
       postDate: postDate ? new Date(postDate) : job.postDate,
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : job.applicationDeadline,
    status,
     companyURL,
       },
    { transaction ,createdBy: userId }
  );

  return newJob;
};
const AddJob = async (req, res) => {
  const userId = req.user.id;

  try {
    const newJob = await createJobLogic(req.body, userId);
    logAction({
      level: "info",
      action: "createJob",
      entityId: newJob.id,
      userId,
      status: "success",
      message: "Job created successfully"
    });

    return res.status(201).json({ newJob });
  } catch (err) {
    logAction({
      level: "error",
      action: "createJob",
      status: "fail",
      message: err.message
    });
    return res.status(500).json({ error: err.message });
  }
};


const GetJobs = async (req, res) => {
  try {
    const user = req.user;
    let jobs;

    const regionsMap = {
      "الشمال": ["المفرق", "عجلون", "جرش", "إربد"],
      "North": ["Mafraq", "Ajloun", "Jerash", "Irbid"],
      "الوسط": ["عمان", "الزرقاء", "البلقاء", "مادبا"],
      "Central": ["Amman", "Zarqa", "Balqa", "Madaba"],
      "الجنوب": ["الكرك", "معان", "العقبة"],
      "South": ["Karak", "Ma'an", "Aqaba"],
    };

    if (user.roleId === 1) {
      jobs = await Job.findAll({
        where: {
          deletedAt: null,
          [Op.or]: [{ status: "مفتوحة" }, { status: null }]
        },
        include: {
          model: User,
          where: { roleId: 1, deletedAt: null },
          attributes: [],
          required: true,
        },
      });
    } else if (user.roleId === 2) {
      const graduate = await Graduate.findOne({ where: { userId: user.id } });
      if (!graduate) return res.status(404).json({ message: "لم يتم العثور على بيانات الخريج" });

      const gradRegion = graduate.region;
      const allowedRegions = regionsMap[gradRegion] ?? [gradRegion];

      jobs = await Job.findAll({
        where: {
          deletedAt: null,
          [Op.and]: [
            { [Op.or]: [{ status: "مفتوحة" }, { status: null }, { status: "" }] },
            { location: { [Op.in]: allowedRegions } }
          ]
        },
        include: {
          model: User,
          where: { roleId: 1, deletedAt: null },
          attributes: [],
          required: true,
        },
        order: [['createdAt', 'DESC']],
      });

      const priorityOrder = { 'عاجل': 1, 'مميزة': 2, null: 3, '': 3 };
      jobs.sort((a, b) => {
        const aPriority = priorityOrder[a.priority?.trim()] ?? 4;
        const bPriority = priorityOrder[b.priority?.trim()] ?? 4;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      logAction({
        level: "info",
        action: "getAllJobs",
        status: "success",
        message: `Graduate fetched ${jobs.length} jobs for region: ${gradRegion}`,
        userId: user.id,
        ip: req.ip,
      });
    }

    res.status(200).json(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    logAction({
      level: "error",
      action: "getAllJobs",
      status: "fail",
      message: error.message,
      userId: req.user?.id,
      ip: req.ip,
    });
    res.status(500).json({ message: "حدث خطأ أثناء جلب الوظائف" });
  }
};


const getJobById = async (jobId) => {
  try {
    const job = await Job.findByPk(jobId);
    if (!job) {
      logAction({
        level: "warn",
        action: "getJobById",
        entityId: jobId,
        status: "fail",
        message: "Job not found in database"
      });
      return null;
    }

    logAction({
      level: "info",
      action: "getJobById",
      entityId: jobId,
      status: "success",
      message: "Job fetched successfully"
    });

    return job;
  } catch (err) {
    logAction({
      level: "error",
      action: "getJobById",
      entityId: jobId,
      status: "fail",
      message: err.message
    });
    throw new Error(`Error fetching job by ID: ${err.message}`);
  }
};

const UpdateJob = async (req, res) => {
  const { jobId } = req.params;
  const updatedBy = req.user.id;

  const {
    title,
    description,
    location,
    salary,
    employer,
    priority,
    requirements,
    jobType,
    postDate,
    applicationDeadline
  } = req.body;

  try {
    const job = await Job.findByPk(jobId);
    if (!job) {
      logAction({
        level: "warn",
        action: "updateJob",
        entityId: jobId,
        status: "fail",
        message: "Job not found"
      });
      return res.status(404).json({ message: "No job with this Id." });
    }

    
    const updateData = {
      title,
      description,
      location,
      salary,
      employer,
      priority,
      requirements,
      jobType,
      postDate: postDate ? new Date(postDate) : job.postDate,
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : job.applicationDeadline,
      updatedBy
    };

    // 3️⃣ تحديث الوظيفة
    await job.update(updateData);

    logAction({
      level: "info",
      action: "updateJob",
      entityId: jobId,
      updatedBy: updatedBy,
      status: "success",
      message: "Job updated successfully"
    });

    res.status(200).json({ job });

  } catch (err) {
    logAction({
      level: "error",
      action: "updateJob",
      entityId: jobId,
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
  }
};


const DeleteJob = async (req, res) => {
  const { jobId } = req.params;
  const deletedBy = req.user.id;
  try {
    const job = await Job.findByPk(jobId);
    if (!job) {
      logAction({
        level: "warn",
        action: "deleteJob",
        entityId: jobId,
        status: "fail",
        message: "Job not found"
      });
      return res.status(404).json({ message: "Job not found" });
    }

 
    await job.destroy({deletedBy : deletedBy});

    logAction({
      level: "info",
      action: "deleteJob",
      entityId:  jobId,
      status: "success",
      message: "Job deleted successfully"
    });

    res.status(200).json({ message: "Job deleted successfully." });
  } catch (err) {
    logAction({
      level: "error",
      action: "deleteJob",
      entityId: jobId,
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
  }
};

// العمل لوظيفة جديدة (غير موجودة)
// const workForNotExistJob = async (req, res) => {
//   try {
//     const userId  = req.user.id;
//     const userGraduate = await Graduate.findOne({ where: { userId } });

//     if (!userGraduate) {
//       logAction({
//         level: "warn",
//         action: "workForNotExistJob",
//         userId,
//         status: "fail",
//         message: "No graduate associated with this user"
//       });
//       return res.status(404).json({ message: "No graduate associated with this user." });
//     }

//     const newJob = await AddJob(req, res);
//     if (!newJob) return;

//     req.body.newJobId = newJob.id;
//     const newEmploymentInfo = await ctrlEmploymentInfo.AddEmploymentInfo(req, res);

//     logAction({
//       level: "info",
//       action: "workForNotExistJob",
//       entityId: newJob.id,
//       userId,
//       status: "success",
//       message: "Graduate assigned to new job"
//     });

//     res.status(201).json({ newJob, newEmploymentInfo });
//   } catch (err) {
//     logAction({
//       level: "error",
//       action: "workForNotExistJob",
//       status: "fail",
//       message: err.message
//     });
//     res.status(500).json({ error: err.message });
//   }
// };

// const workForNotExistJob = async (req, res) => {
//   const userId = req.user.id;
//   const ip = req.ip;
//   const t = await sequelize.transaction();

//   try {
//     const graduate = await Graduate.findOne({
//       where: { id: userId },
//       transaction: t
//     });

//     if (!graduate) {
//       await t.rollback();
//       logAction({
//         level: "warn",
//         action: "workForNotExistJob",
//         userId,
//         status: "fail",
//         message: "No graduate associated with this user"
//       });
//       return res.status(404).json({ message: "No graduate associated with this user." });
//     }

//     const newJob = await createJobLogic(req.body, userId, t);
//     req.body.newJobId = newJob.id;

//     const newEmploymentInfo = await addEmploymentLogic(req.body, userId, ip, t);

//     await t.commit();

//     logAction({
//       level: "info",
//       action: "workForNotExistJob",
//       entityId: newJob.id,
//       userId,
//       status: "success",
//       message: "Graduate assigned to new job"
//     });

//     return res.status(201).json({ newJob, newEmploymentInfo });
//   } catch (err) {
//     await t.rollback();
//     logAction({
//       level: "error",
//       action: "workForNotExistJob",
//       status: "fail",
//       message: err.message
//     });
//     return res.status(500).json({ error: err.message });
//   }
// };

const workForNotExistJob = async (req, res) => {
  const userId = req.user.id;
  const ip = req.ip;
  const { startDate } = req.body;
  const t = await sequelize.transaction();

  let newJob = null; // تعريف متغير خارج try لتجنب undefined

  try {
    // البحث عن الخريج المرتبط بالمستخدم
    const graduate = await Graduate.findOne({
      where: { userId },
      transaction: t
    });

    if (!graduate) {
      await t.rollback();
      await logAction({
        level: "warn",
        action: "workForNotExistJob",
        userId,
        status: "fail",
        message: "No graduate associated with this user"
      });
      return res.status(404).json({ message: "No graduate associated with this user." });
    }

    // إنشاء وظيفة جديدة
    newJob = await createJobLogic(req.body, userId, t);

    // تحضير بيانات العمل للإضافة
    req.body.newJobId = newJob.id;
    req.body.orderProgressStatus = 'تم القبول';
    req.body.startDate = startDate || new Date();

    // إضافة معلومات العمل
    const newEmploymentInfo = await ctrlEmploymentInfo.addEmploymentLogic(req.body, userId, ip, t);

    await t.commit();

    // تسجيل النجاح
    await logAction({
      level: "info",
      action: "workForNotExistJob",
      entityId: newJob.id,
      userId,
      status: "success",
      message: "Graduate assigned to new job"
    });

    return res.status(201).json({ newJob, newEmploymentInfo });

  } catch (err) {
    await t.rollback();

    await logAction({
      level: "error",
      action: "workForNotExistJob",
      entityId: newJob?.id || null, // استخدام ? لتجنب undefined
      userId,
      status: "fail",
      message: err.message
    });

    return res.status(500).json({ error: err.message });
  }
};



// العمل لوظيفة موجودة
// const workForExistJob = async (req, res) => {
//   const userId =req.user.id;
//   const { JobId } = req.body;
//   try {

//     const job = await getJobById(JobId);
//     if (!job) return res.status(404).json({ message: "No job with this id." });

//     const isApplied = await ctrlEmploymentInfo.CheckGraduateAppliedToJob(req, res);
//     if (!isApplied) return res.status(400).json({ message: "Graduate did not make any order to job" });

//     const EmpInfo = await ctrlEmploymentInfo.AddEmploymentInfo(req, res);

//     logAction({
//       level: "info",
//       action: "workForExistJob",
//       entityId: JobId,
//       userId,
//       status: "success",
//       message: "Graduate assigned to existing job"
//     });

//     res.status(201).json({ EmpInfo });
//   } catch (err) {
//     logAction({
//       level: "error",
//       action: "workForExistJob",
//       status: "fail",
//       message: err.message
//     });
//     res.status(500).json({ error: err.message });
//   }
// };

const workForExistJob = async (req, res) => {
  const userId = req.user.id;
  const ip = req.ip;
  const { jobId } = req.body;
  const t = await sequelize.transaction();

  try {
    // التحقق من المستخدم
    const user = await User.findByPk(userId, { transaction: t });
    if (!user) {
      await t.rollback();
      return res.status(404).json({ message: "User not found!" });
    }

    // التحقق من الوظيفة
    const job = await Job.findByPk(jobId, { transaction: t });
    if (!job) {
      await t.rollback();
      return res.status(404).json({ message: "No job with this id." });
    }

    // التحقق من الخريج
    const graduate = await Graduate.findOne({ where: { userId }, transaction: t });
    if (!graduate) {
      await t.rollback();
      return res.status(404).json({ message: "Graduate not found!" });
    }

    // التحقق إذا قدم للخدمة مسبقاً
    const isApplied = await EmploymentInfo.findOne({
      where: { graduateId: graduate.id, jobId, orderProgressStatus: "تم التقدم" },
      transaction: t
    });

    if (!isApplied) {
      await t.rollback();
      return res.status(400).json({ message: "Graduate did not apply to this job" });
    }

    // تعيين الوظيفة الجديدة
    req.body.newJobId = jobId;

    // إنشاء سجل العمل الجديد
    const emp = await addEmploymentLogic(req.body, userId, ip, t);

    await t.commit();

    logAction({
      level: "info",
      action: "workForExistJob",
      entityId: jobId,
      userId,
      status: "success",
      message: "Graduate assigned to existing job"
    });

    return res.status(201).json({ emp });

  } catch (err) {
    await t.rollback();
    logAction({
      level: "error",
      action: "workForExistJob",
      status: "fail",
      message: err.message,
      userId,
      ip
    });
    return res.status(500).json({ error: err.message });
  }
};

// التقديم على وظيفة موجودة
const applyForExistJob = async (req, res) => {
  const userId = req.user.id;
  const { jobId } = req.params;
  const ip = req.ip;

  try {
    const job = await getJobById(jobId);
    if (!job) return res.status(404).json({ message: "No job with this id." });

    const alreadyApplied = await ctrlEmploymentInfo.CheckGraduateAppliedToJob(userId, jobId, ip);
    if (alreadyApplied) return res.status(400).json({ message: "Graduate already applied to this job." });

    const newEmployment = await ctrlEmploymentInfo.addEmploymentLogic(
      { newJobId: jobId ,orderProgressStatus : 'تم التقدم'}, 
      userId,
      ip
    );

    logAction({
      level: "info",
      action: "applyForExistJob",
      entityId: newEmployment.id,
      userId,
      status: "success",
      message: "Graduate applied to existing job"
    });

    return res.status(201).json({ newEmployment });
  } catch (err) {
    logAction({
      level: "error",
      action: "applyForExistJob",
      status: "fail",
      message: err.message,
      userId,
      ip
    });
    return res.status(500).json({ error: err.message });
  }
};

const getCurrentJob = async (req, res) => {
  const userId = req.user.id;
  try {
    // نجيب الوظيفة الحالية المرتبطة بالمستخدم مباشرة عبر include
    const empInfo = await EmploymentInfo.findOne({
      where: { orderProgressStatus: "تم القبول" },
      attributes: ["startDate"], 
      include: [
        {
          model: Graduate,
          where: { userId },
          attributes: [], // ما بدنا أي بيانات من Graduate
        },
        {
          model: Job,
          attributes: ["title", "employer", "salary", "jobType"],
        },
      ],
    });

    if (!empInfo) {
      logAction({
        level: "warn",
        action: "getCurrentJob",
        userId,
        status: "fail",
        message: "No accepted job found for this user",
      });
      return res.status(404).json({ message: "No accepted job found for this user." });
    }

  
    return res.status(200).json(empInfo);
  } catch (err) {
    logAction({
      level: "error",
      action: "getCurrentJob",
      userId,
      status: "fail",
      message: err.message,
    });
    return res.status(500).json({ error: err.message });
  }
};

export default {
  AddJob,
  GetJobs,
  getJobById,
  UpdateJob,
  DeleteJob,
  workForNotExistJob,
  workForExistJob,
  applyForExistJob,
  getCurrentJob
};
