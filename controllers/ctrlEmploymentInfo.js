import EmploymentInfo from "../models/EmploymentInfo.js";  
import Graduate from "../models/Graduate.js";
import Job from "../models/Job.js";// تأكد من استدعاء instance من Sequelize
import { logAction } from "../utils/logger.js";

const AddEmploymentInfo = async (req, res) => {
  const  createdBy = req.user.id;
  const { StartDate, newJobId, OrderProgressStatus, EndDate } = req.body;

  const t = await sequelize.transaction(); 

  try {
    const graduate = await Graduate.findOne({ where: { id: createdBy }, transaction: t });
    if (!graduate) {
      await t.rollback();
      logAction({ level: "warn", action: "AddEmploymentInfo", status: "fail", message: "Graduate not found", userId, ip: req.ip });
      return res.status(404).json({ message: "No graduate with this id." });
    }

    const JobObj = await Job.findByPk(newJobId, { transaction: t });
    if (!JobObj) {
      await t.rollback();
      logAction({ level: "warn", action: "AddEmploymentInfo", status: "fail", message: "Job not found", userId, ip: req.ip });
      return res.status(404).json({ message: "No job with this id." });
    }

    // إنهاء العمل القديم إذا موجود
    const OldEmploymentInfo = await EmploymentInfo.findOne({
      where: { GraduateId: graduate.id, OrderProgressStatus: "تم القبول" },
      transaction: t
    });

    if (OldEmploymentInfo) {
      OldEmploymentInfo.EndDate = new Date();
      OldEmploymentInfo.OrderProgressStatus = 'تم إنهاء العمل';
      await OldEmploymentInfo.save({ transaction: t });
    }

    const NewEmploymentInfo = await EmploymentInfo.create(
      {
        GraduateId: graduate.id,
        StartDate,
        JobId: JobObj.id,
        OrderProgressStatus,
        EndDate,
      },
      {
    transaction: t,
    userId,
    hooksMessage: `EmploymentInfo added by user ${userId}`, 
    ip: req.ip,                                               // ← يمكن تمرير أي بيانات إضافية
      }
    );

    await t.commit();
    logAction({ level: "info", action: "AddEmploymentInfo", status: "success", message: "EmploymentInfo added", userId, ip: req.ip });
    return res.status(201).json({ NewEmploymentInfo });
  } catch (err) {
    await t.rollback();
    logAction({ level: "error", action: "AddEmploymentInfo", status: "fail", message: err.message, userId, ip: req.ip });
    return res.status(500).json({ message: "Error creating EmploymentInfo", error: err.message });
  }
};

const CheckGraduateAppliedToJob = async (req, res) => {
  const userId  = req.user.id;
  const { JobId } = req.body;

  try {
    const graduate = await Graduate.findOne({ where: { id: userId } });
    if (!graduate) {
      logAction({ level: "warn", action: "CheckGraduateAppliedToJob", status: "fail", message: "Graduate not found", userId, ip: req.ip });
      return res.status(404).json({ message: "Graduate not found." });
    }

    const empInfo = await EmploymentInfo.findOne({
      where: { GraduateId: graduate.id, JobId, OrderProgressStatus: "تم التقدم" }
    });

    if (empInfo) {
      logAction({ level: "info", action: "CheckGraduateAppliedToJob", status: "success", message: "Application found", userId, ip: req.ip });
      return res.status(200).json({ empInfo });
    } else {
      logAction({ level: "info", action: "CheckGraduateAppliedToJob", status: "fail", message: "No application found", userId, ip: req.ip });
      return res.status(404).json({ message: "No application found for this job by the graduate." });
    }
  } catch (err) {
    logAction({ level: "error", action: "CheckGraduateAppliedToJob", status: "fail", message: err.message, userId, ip: req.ip });
    return res.status(500).json({ error: err.message });
  }
};
const DeleteEmploymentInfo = async (req, res) => {
  const { employmentInfoId } = req.params;
  const  userId  = req.user.id;
  try {
    const employmentInfo = await EmploymentInfo.findByPk(employmentInfoId);
    if (!employmentInfo) {
      logAction({ level: "warn", action: "DeleteEmploymentInfo", status: "fail", message: "EmploymentInfo not found", userId, ip: req.ip });
      return res.status(404).json({ message: "EmploymentInfo not found." });
    }   
    await employmentInfo.destroy({
      deletedBy: userId,
      hooksMessage: `EmploymentInfo deleted by user ${userId}`, 
      ip: req.ip,                                               // ← يمكن تمرير أي بيانات إضافية    
    });
    logAction({ level: "info", action: "DeleteEmploymentInfo", status: "success", message: "EmploymentInfo deleted", userId, ip: req.ip });
    return res.status(200).json({ message: "EmploymentInfo deleted successfully." });
  }
  catch (err) {
    logAction({ level: "error", action: "DeleteEmploymentInfo", status: "fail", message: err.message, userId, ip: req.ip });
    return res.status(500).json({ error: err.message });
  }
};

export default { AddEmploymentInfo, CheckGraduateAppliedToJob,DeleteEmploymentInfo };
