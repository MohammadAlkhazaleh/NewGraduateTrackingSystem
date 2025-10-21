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
    applicationDeadLine,
    status,
    companyURL,
    workType,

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
      postDate,
      applicationDeadLine,
    status,
     companyURL,
    workType,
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

// استرجاع كل الوظائف
const GetJobs = async (req, res) => {
  
  try {
    const jobs = await Job.findAll();
//     const jobs = await Job.findAll({
//       where: {
//   status: { [Op.in]: ["مفعلة", null] },
//   deletedAt: null
// },
//       include: {
//         model: User,
//         where: { roleId: 1 },
//         attributes: [],
//         required: true, 

//       }
//     });
//     const jobs1 = await Job.findAll({
//   include: [{
//     model: User,
//     attributes: [],
//     where: { roleId: 1 },
//     required: true
//   }]
// });

// هذه تكلفنا استعلام واحد فقط ولا يمكن حقن فيه بيانات 
// const role = parseInt(1, 10); // تحقق نوعي
// const jobs = await sequelize.query(
//   `SELECT * FROM "Jobs" WHERE "UserId" IN (
//      SELECT id FROM "Users" WHERE "roleId" = :role
//    )`,
//   { replacements: { role }, type: sequelize.QueryTypes.SELECT }
// );


///هذه الطريقه مناسبة جدا اذا عدد المستخدمين قليل ///
// ولكنها تكلفنا 3 استعلامات 

// const users = await User.findAll({
//   where: { roleId: 1 },
//   attributes: ['id']
// });

// const userIds = users.map(u => u.id);

// const jobs = await Job.findAll({
//   where: { UserId: userIds }
// });

    logAction({
      level: "info",
      action: "getJobs",
      status: "success",
      message: "Fetched all jobs"
    });

    res.status(200).json(jobs);
  } catch (err) {
    logAction({
      level: "error",
      action: "getJobs",
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
  }
};

// الحصول على وظيفة بالمعرف (دون Response)
const getJobById = async (req,res) => {
  const { jobId } = req.params;

  try {
    const job = await Job.findByPk(jobId);
    res.status(200).json(job);
  } catch (err) {
    logAction({
      level: "error",
      action: "getJobById",
      entityId: jobId,
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
  }
};

// تحديث وظيفة
const UpdateJob = async (req, res) => {

  const { jobId } = req.params;
  const { title, description, location, salary, employer, priority, requirements, jobType, postDate } = req.body;
  const updatedBy= req.user.id;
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
await job.update({ title, description, location, salary, employer, priority, requirements, jobType, postDate },{updatedBy :updatedBy});
 
    logAction({
      level: "info",
      action: "updateJob",
      entityId: jobId,
      updatedBy :updatedBy,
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

// حذف وظيفة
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
  const t = await sequelize.transaction();

  try {
    const graduate = await Graduate.findOne({
      where: { userId: userId },
      transaction: t
    });

    if (!graduate) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "workForNotExistJob",
        userId,
        status: "fail",
        message: "No graduate associated with this user"
      });
      return res.status(404).json({ message: "No graduate associated with this user." });
    }

    const newJob = await createJobLogic(req.body, userId, t);
    req.body.newJobId = newJob.id;
    req.body.orderProgressStatus = 'تم القبول';
    req.body.startDate = new Date();
    const newEmploymentInfo = await ctrlEmploymentInfo.addEmploymentLogic(req.body, userId, ip, t);

    await t.commit();

    logAction({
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
    logAction({
      level: "error",
      action: "workForNotExistJob",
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
  const { JobId } = req.body;
  const t = await sequelize.transaction();

  try {
    const job = await Job.findByPk(JobId, { transaction: t });
    if (!job) {
      await t.rollback();
      return res.status(404).json({ message: "No job with this id." });
    }

    // تحقّق إن الخريج قدّم فعلاً للوظيفة
    const isApplied = await EmploymentInfo.findOne({
      where: { GraduateId: userId, JobId, OrderProgressStatus: "تم القبول" },
      transaction: t
    });

    if (!isApplied) {
      await t.rollback();
      return res.status(400).json({ message: "Graduate did not make any order to job" });
    }

    req.body.newJobId = JobId;
    const emp = await addEmploymentLogic(req.body, userId, ip, t);

    await t.commit();

    logAction({
      level: "info",
      action: "workForExistJob",
      entityId: JobId,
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
      message: err.message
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
      { newJobId: jobId ,startDate: new Date().toISOString(),orderProgressStatus : 'تم التقدم'}, // يمكن إضافة startDate أو orderProgressStatus إذا أردت
      userId,
      ip
    );

    logAction({
      level: "info",
      action: "applyForExistJob",
      entityId: jobId,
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
    // نجلب الـ Graduate المرتبط بالمستخدم مع معلومات التوظيف والوظيفة نفسها
    const graduate = await Graduate.findOne({
      where: { userId },
      include: [
        {
          model: EmploymentInfo,
          where: { orderProgressStatus: "تم القبول" },
          required: false, // لو ما فيه وظيفة مقبولة ما يفشل الاستعلام
          include: [
            {
              model: Job,
              attributes: ["title", "employer", "salary", "jobType"],
            },
          ],
        },
      ],
    });

    if (!graduate) {
      logAction({
        level: "warn",
        action: "getCurrentJob",
        userId,
        status: "fail",
        message: "No graduate associated with this user",
      });
      return res.status(404).json({ message: "No graduate associated with this user." });
    }

    // لو ما في أي وظيفة مقبولة
    if (!graduate.EmploymentInfos || graduate.EmploymentInfos.length === 0) {
      logAction({
        level: "warn",
        action: "getCurrentJob",
        userId,
        status: "fail",
        message: "No accepted job found for this graduate",
      });
      return res.status(404).json({ message: "No accepted job found for this graduate." });
    }

    // نحصل على أول وظيفة مقبولة (عادة واحدة فقط)
    const empInfo = graduate.EmploymentInfos[0];
    const result = {
      graduateId: graduate.id,
      graduateName: `${graduate.firstName} ${graduate.lastName}`,
      ...empInfo.toJSON(),
    };

    logAction({
      level: "info",
      action: "getCurrentJob",
      userId,
      status: "success",
      message: "Current job retrieved successfully",
    });

    return res.status(200).json(result);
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
