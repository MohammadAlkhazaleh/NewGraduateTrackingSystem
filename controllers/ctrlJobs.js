import Graduate from "../models/Graduate.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import ctrlEmploymentInfo from "./ctrlEmploymentInfo.js";
import { logAction } from "../utils/logger.js";

// إضافة وظيفة جديدة
const AddJob = async (req, res) => {
  const userId = req.user.id;
   const { title, description, location, salary, employer, priority, requirements, jobType, postDate } = req.body;
  try {
   

    const newJob = await Job.create({
      title,
      description,
      location,
      salary,
      employer,
      priority,
      requirements,
      jobType,
      postDate,
      
    },{createdBy: userId});

    logAction({
      level: "info",
      action: "createJob",
      entityId: newJob.id,
      userId,
      status: "success",
      message: "Job created successfully"
    });

    res.status(201).json({ newJob });
    return newJob; // مهم للاستخدام الداخلي
  } catch (err) {
    logAction({
      level: "error",
      action: "createJob",
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
    return null;
  }
};

// استرجاع كل الوظائف
const GetJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      include: {
        model: User,
        where: { roleId: 1 },
        attributes: []
      }
    });
    const jobs1 = await Job.findAll({
  include: [{
    model: User,
    attributes: [],
    where: { roleId: 1 },
    required: true
  }]
});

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
await job.update({ title, description, location, salary, employer, priority, requirements, jobType, createdBy: updatedBy, postDate },{updatedBy :updatedBy});
 
    logAction({
      level: "info",
      action: "updateJob",
      entityId: job.id,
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
      entityId: jobId,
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
const workForNotExistJob = async (req, res) => {
  try {
    const userId  = req.user.id;
    const userGraduate = await Graduate.findOne({ where: { userId } });

    if (!userGraduate) {
      logAction({
        level: "warn",
        action: "workForNotExistJob",
        userId,
        status: "fail",
        message: "No graduate associated with this user"
      });
      return res.status(404).json({ message: "No graduate associated with this user." });
    }

    const newJob = await AddJob(req, res);
    if (!newJob) return;

    req.body.JobId = newJob.id;
    const newEmploymentInfo = await ctrlEmploymentInfo.AddEmploymentInfo(req, res);

    logAction({
      level: "info",
      action: "workForNotExistJob",
      entityId: newJob.id,
      userId,
      status: "success",
      message: "Graduate assigned to new job"
    });

    res.status(201).json({ newJob, newEmploymentInfo });
  } catch (err) {
    logAction({
      level: "error",
      action: "workForNotExistJob",
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
  }
};

// العمل لوظيفة موجودة
const workForExistJob = async (req, res) => {
  const userId =req.user.id;
  const { JobId } = req.body;
  try {

    const job = await getJobById(JobId);
    if (!job) return res.status(404).json({ message: "No job with this id." });

    const isApplied = await ctrlEmploymentInfo.CheckGraduateAppliedToJob(req, res);
    if (!isApplied) return res.status(400).json({ message: "Graduate did not make any order to job" });

    const EmpInfo = await ctrlEmploymentInfo.AddEmploymentInfo(req, res);

    logAction({
      level: "info",
      action: "workForExistJob",
      entityId: JobId,
      userId,
      status: "success",
      message: "Graduate assigned to existing job"
    });

    res.status(201).json({ EmpInfo });
  } catch (err) {
    logAction({
      level: "error",
      action: "workForExistJob",
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
  }
};

// التقديم على وظيفة موجودة
const applyForExistJob = async (req, res) => {
   const userId =req.user.id;
  const { JobId } = req.body;
  try {
    const job = await getJobById(JobId);
    if (!job) return res.status(404).json({ message: "No job with this id." });

    const isApplied = await ctrlEmploymentInfo.CheckGraduateAppliedToJob(req, res);
    if (isApplied) return res.status(400).json({ message: "Graduate already applied to this job." });

    const EmpInfo = await ctrlEmploymentInfo.AddEmploymentInfo(req, res);

    logAction({
      level: "info",
      action: "applyForExistJob",
      entityId: JobId,
      userId,
      status: "success",
      message: "Graduate applied to existing job"
    });

    res.status(201).json({ EmpInfo });
  } catch (err) {
    logAction({
      level: "error",
      action: "applyForExistJob",
      status: "fail",
      message: err.message
    });
    res.status(500).json({ error: err.message });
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
  applyForExistJob
};
