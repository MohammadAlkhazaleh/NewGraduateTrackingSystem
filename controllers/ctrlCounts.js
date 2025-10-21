import Graduate from "../models/Graduate.js";
import User from "../models/User.js" // تأكد من استدعاء Job
import { Op } from "sequelize";
import { logAction } from "../utils/logger.js";
import Job from "../models/Job.js"
const getGraduateStats = async (req, res) => {
  try {
    const totalGraduates = await Graduate.count();
    if (totalGraduates === 0) {
      logAction({ level: "warn", action: "getGraduateStats", status: "fail", message: "No graduates found", ip: req.ip, userAgent: req.headers["user-agent"], userId: req.user?.id });
      return res.status(404).json({ message: "No graduates found" });
    }

    const totalEmployeed = await Graduate.count({ where: { [Op.or]: [{ Status: "Employeed" }, { Status: "موظف" }, { Status: "employeed" }] } });
    const totalFreeLance = await Graduate.count({ where: { [Op.or]: [{ Status: "Freelance Work" }, { Status: "عمل حر" }, { Status: "freelance work" }] } });
    const totalLookingForWork = await Graduate.count({ where: { [Op.or]: [{ Status: "يبحث عن عمل" }] } });
    const totalSocialSecurityRegistration = await Graduate.count({ where: { SocialSecurityNumber: { [Op.ne]: null, [Op.not]: "" } } });

    logAction({ level: "info", action: "getGraduateStats", status: "success", message: "Graduate stats retrieved", ip: req.ip, userAgent: req.headers["user-agent"], userId: req.user?.id });

    res.status(200).json({ totalGraduates, totalEmployeed, totalFreeLance, totalLookingForWork, totalSocialSecurityRegistration });
  } catch (err) {
    logAction({ level: "error", action: "getGraduateStats", status: "fail", message: err.message, ip: req.ip, userAgent: req.headers["user-agent"], userId: req.user?.id });
    res.status(500).json({ error: err.message });
  }
};

const NumberOfEmployedPerBatchAtYourRegion = async (req, res) => {
  try {
    const  userId  = req.user.id;

    const userGraduate = await Graduate.findOne({ where: { userId }, attributes: ["batchNumber", "region", "major"] });
    if (!userGraduate) {
      logAction({ level: "warn", action: "NumberOfEmployedPerBatchAtYourRegion", status: "fail", message: "Graduate not found", ip: req.ip, userAgent: req.headers["user-agent"], userId });
      return res.status(404).json({ message: "Graduate not found." });
    }

    const numberOfEmployees = await Graduate.count({ where: { batchNumber: userGraduate.batchNumber, region: userGraduate.region, major: userGraduate.major, Status: "موظف" } });
    const totalGraduates = await Graduate.count({ where: { batchNumber: userGraduate.batchNumber, region: userGraduate.region, major: userGraduate.major } });
    const employmentRate = totalGraduates > 0 ? numberOfEmployees / totalGraduates : 0;

    logAction({ level: "info", action: "NumberOfEmployedPerBatchAtYourRegion", status: "success", message: `Employment rate calculated: ${employmentRate}`, ip: req.ip, userAgent: req.headers["user-agent"], userId });

    res.status(200).json({ employmentRate });
  } catch (error) {
    logAction({ level: "error", action: "NumberOfEmployedPerBatchAtYourRegion", status: "fail", message: error.message, ip: req.ip, userAgent: req.headers["user-agent"], userId: req.user?.id });
    res.status(500).send({ error: error.message });
  }
};

const getJobCountsAtYourRegion = async (req, res) => {
   const userId = req.user.id;
  try {
   
    const graduate = await Graduate.findOne({ where: { userId } });
    if (!graduate) {
      logAction({ level: "warn", action: "getJobCountsAtYourRegion", status: "fail", message: "Graduate not found", ip: req.ip, userAgent: req.headers["user-agent"], userId });
      return res.status(404).json({ message: "Graduate not found" });
    }

    const userRegion = String(graduate.region || "").trim();
    const north = ["اربد", "عجلون", "جرش", "المفرق"];
    const central = ["عمان", "الزرقاء", "البلقاء", "مادبا"];
    const south = ["الكرك", "الطفيلة", "معان", "العقبة"];
    const regionMapping = { شمال: north, الشمال: north, وسط: central, الوسط: central, جنوب: south, الجنوب: south };
    const mappedRegion = regionMapping[userRegion];

    if (!mappedRegion || mappedRegion.length === 0) {
      logAction({ level: "warn", action: "getJobCountsAtYourRegion", status: "fail", message: "User region not mapped", ip: req.ip, userAgent: req.headers["user-agent"], userId });
      return res.status(400).json({ message: "User region not mapped or empty" });
    }

    // const TotalJobs = await Job.count({ where: { location: { [Op.in]: mappedRegion } } });
      const TotalJobs = await Job.count({
  where: {
    location: { [Op.in]: mappedRegion },
    deletedAt: null,
    [Op.or]: [
      { status: "مفتوحة" },
      { status: null }
    ]
  },
  include: [
    {
      model: User,
      attributes: [], // ما بدنا بيانات المستخدم، بس بدنا نتحقق من الدور
      where: { roleId: 1 } // فقط المستخدمين اللي roleId تبعهم = 1
    }
  ]
});
    logAction({ level: "info", action: "getJobCountsAtYourRegion", status: "success", message: `Total jobs: ${TotalJobs}`, ip: req.ip, userAgent: req.headers["user-agent"], userId });

    res.status(200).json(TotalJobs);
  } catch (error) {
    logAction({ level: "error", action: "getJobCountsAtYourRegion", status: "fail", message: error.message, ip: req.ip, userAgent: req.headers["user-agent"], userId: req.user?.id });
    res.status(500).send({ message: error.message });
  }
};

const getGraduatesCountsAtYourRegion = async (req, res) => {
  const userId = req.user.id;
  try {
    const graduate = await Graduate.findOne({ where: { userId } });
    if (!graduate) {
      logAction({ level: "warn", action: "getGraduatesCountsAtYourRegion", status: "fail", message: "Graduate not found", ip: req.ip, userAgent: req.headers["user-agent"], userId });
      return res.status(404).json({ message: "Graduate not found" });
    }

    const count  = await Graduate.count({ where: { region : graduate.region } });

    logAction({ level: "info", action: "getGraduatesCountsAtYourRegion", status: "success", message: `Total graduates: ${count}`, ip: req.ip, userAgent: req.headers["user-agent"], userId });  
    res.status(200).json(count);
  } catch (error) {
    logAction({ level: "error", action: "getGraduatesCountsAtYourRegion", status: "fail", message: error.message, ip: req.ip, userAgent: req.headers["user-agent"], userId: req.user?.id });
    res.status(500).send({ message: error.message });
  }
};
export default { getGraduateStats, NumberOfEmployedPerBatchAtYourRegion, getJobCountsAtYourRegion ,getGraduatesCountsAtYourRegion};
