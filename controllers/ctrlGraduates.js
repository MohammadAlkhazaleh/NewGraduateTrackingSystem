import Graduate from "../models/Graduate.js";
import User from "../models/User.js";
import { logAction } from "../utils/logger.js"; // استدعاء logger
 // تأكد من استدعاء instance Sequelize

const getGraduates = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: graduates } = await Graduate.findAndCountAll({
      attributes: [
        "Id","batchNumber","userId","institute","major","birthDate",
        "region","graduationDate","status","socialSecurityNumber"
      ],
      include: [
        {
          model: User,
          attributes: ["firstName", "nationalId", "phoneNumber"]
        }
      ],
      limit,
      offset
    });

    const totalPages = Math.ceil(count / limit);

    logAction({ level: "info", action: "getGraduates", status: "success", message: `Fetched graduates page ${page}`, userId: req.user.id, ip: req.ip });
    
    res.status(200).json({
      graduates,
      pagination: {
        totalItems: count,
        totalPages,
        currentPage: page,
        pageSize: limit
      }
    });
    console.log("Graduates fetched successfully");
  } catch (err) {
    logAction({ level: "error", action: "getGraduates", status: "fail", message: err.message, userId: req.user.id, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};

const AddGraduate = async (req, res) => {
  const currentUserId  = req.user.id;
  const { userId, batchNumber, institute, major, birthDate, region, graduationDate, status, socialSecurityNumber } = req.body;

  try {
    const newGraduate = await Graduate.create({
      userId,
      batchNumber,
      institute,
      major,
      birthDate,
      region,
      graduationDate,
      status,
      socialSecurityNumber,
      createdBy: currentUserId,
      updatedBy: null,
      deletedBy: null

    }, { createdBy: currentUserId } 
    );

    logAction({ level: "info", action: "AddGraduate", status: "success", message: `Graduate created`, userId: currentUserId, ip: req.ip });

    res.status(201).json({ newGraduate });
  } catch (err) {
    logAction({ level: "error", action: "AddGraduate", status: "fail", message: err.message, userId: currentUserId, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};

const UpdateGraduate = async (req, res) => {
  const updatedBy = req.user.id;
  const { nationalId } = req.params;
  const { batchNumber, institute, major, age, region, graduationDate, status, socialSecurityNumber } = req.body;

  try {
    const graduate = await Graduate.findOne({where : {nationalId:nationalId}});
    if (!graduate) {
      logAction({ level: "warn", action: "UpdateGraduate", status: "fail", message: "Graduate not found", updatedBy, ip: req.ip });
      return res.status(404).json({ error: "Graduate not found" });
    }

    await graduate.update({
      batchNumber,
      institute,
      major,
      age,
      region,
      graduationDate,
      status,
      socialSecurityNumber,
    }, {  updatedBy: updatedBy });

    logAction({ level: "info", action: "UpdateGraduate", status: "success", message: "Graduate updated", updatedBy, ip: req.ip });

    res.status(200).json({ graduate });
  } catch (err) {
    logAction({ level: "error", action: "UpdateGraduate", status: "fail", message: err.message, updatedBy, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};

const DeleteGraduate = async (req, res) => {
  const  deletedBy = req.user.id; 
  const { nationalId } = req.params;

  try {
    const graduate = await Graduate.findOne({where : {nationalId:nationalId}});
    if (!graduate) {
      logAction({ level: "warn", action: "DeleteGraduate", status: "fail", message: "Graduate not found", deletedBy, ip: req.ip });
      return res.status(404).json({ error: "Graduate not found" });
    }

    await graduate.destroy({deletedBy:deletedBy}); 

    logAction({ level: "info", action: "DeleteGraduate", status: "success", message: "Graduate deleted", deletedBy, ip: req.ip });

    res.status(200).json({ message: "Graduate deleted successfully (soft delete)" });
  } catch (err) {
    logAction({ level: "error", action: "DeleteGraduate", status: "fail", message: err.message, deletedBy, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};
const getGraduateByNationalId = async (req, res) => {
  const  userId  = req.user.id;
  const { nationalId } = req.params;

  try {
    const graduate = await Graduate.findOne({
      where: { nationalId: nationalId },
      attributes: [
        "batchNumber","institute","major","birthDate","region","graduationDate","status","socialSecurityNumber"],
      include: [
        {
          model: User,
          attributes: ["firstName", "nationalId", "phoneNumber"]
        }
      ]
    });
    if (!graduate) {
      logAction({ level: "warn", action: "getGraduateByNationalId", status: "fail", message: "Graduate not found", userId, ip: req.ip });
      return res.status(404).json({ message: "Graduate not found." });
    }
    logAction({ level: "info", action: "getGraduateByNationalId", status: "success", message: "Graduate fetched", userId, ip: req.ip });
    return res.status(200).json({ graduate });
  } catch (err) {
    logAction({ level: "error", action: "getGraduateByNationalId", status: "fail", message: err.message, userId, ip: req.ip });
    return res.status(500).json({ error: err.message });
  } 
};
export default {
  getGraduates,
  AddGraduate,
  UpdateGraduate,
  DeleteGraduate,
  getGraduateByNationalId
};
