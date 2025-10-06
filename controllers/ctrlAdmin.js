import Admin from "../models/Admin.js";
import User from "../models/User.js";
import { logAction } from "../utils/logger.js"; 

export const getAdmins = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: admins } = await Admin.findAndCountAll({
      attributes: ["adminId", "userId", "department", "createdBy", "updatedBy"],
      include: [    
        {
          model: User,
          attributes: ["firstName", "lastName", "nationalId", "phoneNumber"]
        }
      ],
      limit,
      offset
    });

    const totalPages = Math.ceil(count / limit);

    logAction({ 
      level: "info", 
      action: "getAdmins", 
      status: "success", 
      message: `Fetched admins page ${page}`, 
      userId: req.user.userId, 
      ip: req.ip 
    });

    res.status(200).json({
      admins,
      pagination: {
        totalItems: count,
        totalPages,
        currentPage: page,
        pageSize: limit
      }
    });

  } catch (err) {
    logAction({ 
      level: "error", 
      action: "getAdmins", 
      status: "fail", 
      message: err.message, 
      userId: req.user.userId, 
      ip: req.ip 
    });
    res.status(500).json({ error: err.message });
  }
};


export const addAdmin = async (req, res) => {
  const createdBy = req.user.userId;
  const { userId, department } = req.body;

  try {
    const user = await User.findByPk(userId);
    if (!user) {
      logAction({ level: "warn", action: "addAdmin", status: "fail", message: `User with ID ${userId} not found`, userId: req.user.userId, ip: req.ip });
      return res.status(404).json({ error: "User not found" });
    }

    if (user.roleId !== 1) {
      logAction({ level: "warn", action: "addAdmin", status: "fail", message: `User with ID ${userId} is not an admin`, userId: req.user.userId, ip: req.ip });
      return res.status(400).json({ error: "User is not an admin" });
    }

    const existingAdmin = await Admin.findOne({ where: { userId } });
    if (existingAdmin) {
      logAction({ level: "warn", action: "addAdmin", status: "fail", message: `Admin with user ID ${userId} already exists`, userId: req.user.userId, ip: req.ip });
      return res.status(400).json({ error: "Admin already exists" });
    }

    const newAdmin = await Admin.create({ userId, department }, { createdBy });

    logAction({ level: "info", action: "addAdmin", status: "success", message: `Admin with user ID ${userId} created`, userId: req.user.userId, ip: req.ip });
    res.status(201).json(newAdmin);

  } catch (err) {
    logAction({ level: "error", action: "addAdmin", status: "fail", message: err.message, userId: req.user.userId, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};


export const updateAdmin = async (req, res) => {
  const updatedBy = req.user.userId;
  const { adminId } = req.params;
  const { department } = req.body;

  try {
    const admin = await Admin.findByPk(adminId);
    if (!admin) {
      logAction({ level: "warn", action: "updateAdmin", status: "fail", message: `Admin with ID ${adminId} not found`, userId: req.user.userId, ip: req.ip });
      return res.status(404).json({ error: "Admin not found" });
    }

    await admin.update({ department }, { updatedBy });

    logAction({ level: "info", action: "updateAdmin", status: "success", message: `Admin with ID ${adminId} updated`, userId: req.user.userId, ip: req.ip });
    res.status(200).json(admin);

  } catch (err) {
    logAction({ level: "error", action: "updateAdmin", status: "fail", message: err.message, userId: req.user.userId, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};


export const deleteAdmin = async (req, res) => {
  const deletedBy = req.user.userId;
  const { adminId } = req.params;

  try {
    const admin = await Admin.findByPk(adminId);
    if (!admin) {
      logAction({ level: "warn", action: "deleteAdmin", status: "fail", message: `Admin with ID ${adminId} not found`, userId: req.user.userId, ip: req.ip });
      return res.status(404).json({ error: "Admin not found" });
    }

    await admin.destroy({ deletedBy });

    logAction({ level: "info", action: "deleteAdmin", status: "success", message: `Admin with ID ${adminId} deleted`, userId: req.user.userId, ip: req.ip });
    res.status(200).json({ message: "Admin deleted successfully" });

  } catch (err) {
    logAction({ level: "error", action: "deleteAdmin", status: "fail", message: err.message, userId: req.user.userId, ip: req.ip });
    res.status(500).json({ error: err.message });
  }
};
