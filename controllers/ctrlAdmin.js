import Admin from "../models/Admin.js";
import User from "../models/User.js";
import { logAction } from "../utils/logger.js"; 


export const getAdmins = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { count, rows: admins } = await Admin.findAndCountAll({
      attributes: ["id", "userId", "role", "permissions"],
      include: [    
        {
            model: User,
            attributes: ["firstName", "lastName", "email"]
        }
    ],
      limit,
      offset
    });
    const totalPages = Math.ceil(count / limit);

    logAction({ level: "info", action: "getAdmins", status: "success", message: `Fetched admins page ${page}`, userId: req.user.id, ip: req.ip });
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
    logAction({ level: "error", action: "getAdmins", status: "fail", message: err.message, userId: req.user.id, ip: req.ip });
    res.status(500).json({ error: err.message });
  } 
};

