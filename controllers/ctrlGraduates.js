import Graduate from "../models/Graduate.js";
import User from "../models/User.js";
import { logAction } from "../utils/logger.js"; // استدعاء logger
 // تأكد من استدعاء instance Sequelize
import sequelize from "../db.js"; 
import { Op } from "sequelize";
// const getGraduates = async (req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;
//     const offset = (page - 1) * limit;

//     const { count, rows: graduates } = await Graduate.findAndCountAll({
//       attributes: [
//         "Id","batchNumber","userId","institute","major","birthDate",
//         "region","graduationDate","status","socialSecurityNumber"
//       ],
//       include: [
//         {
//           model: User,
//           attributes: ["firstName", "nationalId", "phoneNumber"]
//         }
//       ],
//       limit,
//       offset
//     });

//     const totalPages = Math.ceil(count / limit);

//     logAction({ level: "info", action: "getGraduates", status: "success", message: `Fetched graduates page ${page}`, userId: req.user.id, ip: req.ip });
    
//     res.status(200).json({
//       graduates,
//       pagination: {
//         totalItems: count,
//         totalPages,
//         currentPage: page,
//         pageSize: limit
//       }
//     });
//     console.log("Graduates fetched successfully");
//   } catch (err) {
//     logAction({ level: "error", action: "getGraduates", status: "fail", message: err.message, userId: req.user.id, ip: req.ip });
//     res.status(500).json({ error: err.message });
//   }
// };


export const getGraduates = async (req, res) => {
  try {
    // 1️⃣ إعداد الـ pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 2️⃣ جمع الفلاتر من الـ query
    const {
      institute,
      major,
      batchNumber,
      graduationDate,
      status,
      fullName,
      nationalId,
      phoneNumber
    } = req.query;

    // 3️⃣ إنشاء كائن الشروط للـ Graduate
    const gradWhere = {};
    if (institute) gradWhere.institute = { [Op.like]: `%${institute}%` };
    if (major) gradWhere.major = { [Op.like]: `%${major}%` };
    if (batchNumber) gradWhere.batchNumber = { [Op.like]: `%${batchNumber}%` };
    if (graduationDate) gradWhere.graduationDate = { [Op.like]: `%${graduationDate}%` };
    if (status) gradWhere.status = { [Op.like]: `%${status}%` };

    // 4️⃣ إنشاء كائن الشروط للـ User
    const userWhere = {};
  if (fullName) {
  const nameParts = fullName.trim().split(" ");

  if (nameParts.length === 1) {
    // اسم واحد → البحث في firstName أو lastName
    userWhere[Op.or] = [
      sequelize.where(sequelize.fn('LOWER', sequelize.col('firstName')), 'LIKE', `%${nameParts[0].toLowerCase()}%`),
      sequelize.where(sequelize.fn('LOWER', sequelize.col('lastName')), 'LIKE', `%${nameParts[0].toLowerCase()}%`)
    ];
  } else {
    // أكثر من كلمة → أول كلمة firstName والباقي lastName
    const firstNamePart = nameParts[0];
    const lastNamePart = nameParts.slice(1).join(" ");
    userWhere[Op.and] = [
      sequelize.where(sequelize.fn('LOWER', sequelize.col('firstName')), 'LIKE', `%${firstNamePart.toLowerCase()}%`),
      sequelize.where(sequelize.fn('LOWER', sequelize.col('lastName')), 'LIKE', `%${lastNamePart.toLowerCase()}%`)
    ];
  }
}

    if (nationalId) userWhere.nationalId = { [Op.like]: `%${nationalId}%` };
    if (phoneNumber) userWhere.phoneNumber = { [Op.like]: `%${phoneNumber}%` };

    // 5️⃣ تنفيذ الاستعلام مع include + pagination
    const { count, rows: graduates } = await Graduate.findAndCountAll({
      where: gradWhere,
      include: [
        {
          model: User,
          where: userWhere,
          attributes: ["firstName", "lastName", "nationalId", "phoneNumber"],
          required: true
        }
      ],
      attributes: [
        "Id",
        "batchNumber",
        "userId",
        "institute",
        "major",
        "birthDate",
        "region",
        "graduationDate",
        "status",
        "socialSecurityNumber",
      ],
      limit,
      offset,
      order: [["graduationDate", "ASC"]],
    });

    const totalPages = Math.ceil(count / limit);

    // 6️⃣ تسجيل العملية
    logAction({
      level: "info",
      action: "getGraduates",
      status: "success",
      message: `Fetched graduates page ${page} with filters`,
      userId: req.user?.id,
      ip: req.ip,
    });

    // 7️⃣ الرد بالنتيجة
    res.status(200).json({
      graduates,
      pagination: {
        totalItems: count,
        totalPages,
        currentPage: page,
        pageSize: limit,
      },
    });
  } catch (err) {
    logAction({
      level: "error",
      action: "getGraduates",
      status: "fail",
      message: err.message,
      userId: req.user?.id,
      ip: req.ip,
    });
    res.status(500).json({ error: err.message });
  }
};

// const AddGraduate = async (req, res) => {
//   const currentUserId  = req.user.id;
//   const { userId, batchNumber, institute, major, birthDate, region, graduationDate, status, socialSecurityNumber } = req.body;

//   try {
//     const newGraduate = await Graduate.create({
//       userId,
//       batchNumber,
//       institute,
//       major,
//       birthDate,
//       region,
//       graduationDate,
//       status,
//       socialSecurityNumber,
     
//     }, { createdBy: currentUserId } 
//     );

//     logAction({ level: "info", action: "AddGraduate", status: "success", message: `Graduate created`, userId: currentUserId, ip: req.ip });

//     res.status(201).json({ newGraduate });
//   } catch (err) {
//     logAction({ level: "error", action: "AddGraduate", status: "fail", message: err.message, userId: currentUserId, ip: req.ip });
//     res.status(500).json({ error: err.message });
//   }
// };

// const UpdateGraduate = async (req, res) => {
//   const updatedBy = req.user.id;
//   const { nationalId } = req.params;
//   const { batchNumber, institute, major, age, region, graduationDate, status, socialSecurityNumber } = req.body;

//   try {
//     const graduate = await Graduate.findOne({where : {nationalId:nationalId}});
//     if (!graduate) {
//       logAction({ level: "warn", action: "UpdateGraduate", status: "fail", message: "Graduate not found", updatedBy, ip: req.ip });
//       return res.status(404).json({ error: "Graduate not found" });
//     }

//     await graduate.update({
//       batchNumber,
//       institute,
//       major,
//       age,
//       region,
//       graduationDate,
//       status,
//       socialSecurityNumber,
//     }, {  updatedBy: updatedBy });

//     logAction({ level: "info", action: "UpdateGraduate", status: "success", message: "Graduate updated", updatedBy, ip: req.ip });

//     res.status(200).json({ graduate });
//   } catch (err) {
//     logAction({ level: "error", action: "UpdateGraduate", status: "fail", message: err.message, updatedBy, ip: req.ip });
//     res.status(500).json({ error: err.message });
//   }
// };


// const DeleteGraduate = async (req, res) => {
//   const  deletedBy = req.user.id; 
//   const { nationalId } = req.params;

//   try {
//     const graduate = await Graduate.findOne({where : {nationalId:nationalId}});
//     if (!graduate) {
//       logAction({ level: "warn", action: "DeleteGraduate", status: "fail", message: "Graduate not found", deletedBy, ip: req.ip });
//       return res.status(404).json({ error: "Graduate not found" });
//     }

//     await graduate.destroy({deletedBy:deletedBy}); 

//     logAction({ level: "info", action: "DeleteGraduate", status: "success", message: "Graduate deleted", deletedBy, ip: req.ip });

//     res.status(200).json({ message: "Graduate deleted successfully (soft delete)" });
//   } catch (err) {
//     logAction({ level: "error", action: "DeleteGraduate", status: "fail", message: err.message, deletedBy, ip: req.ip });
//     res.status(500).json({ error: err.message });
//   }
// };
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
const getGraduateById = async (req, res) => {
  const userId = req.user.id;

  try {
    const graduate = await Graduate.findOne({
      where: { userId },
      attributes: [
        "batchNumber",
        "institute",
        "major",
        "birthDate", // نحتاجه فقط للحساب، سنحذفه لاحقاً
        "region",
        "graduationDate",
        "status",
        "socialSecurityNumber"
      ],
      include: [
        {
          model: User,
          attributes: ["firstName", "nationalId", "phoneNumber"]
        }
      ]
    });

    if (!graduate) {
      logAction({
        level: "warn",
        action: "getGraduateById",
        status: "fail",
        message: "Graduate not found",
        userId,
        ip: req.ip
      });
      return res.status(404).json({ message: "Graduate not found." });
    }

    // 🧮 حساب العمر
    let age = null;
    if (graduate.birthDate) {
      const birthDate = new Date(graduate.birthDate);
      const today = new Date();
      age = today.getFullYear() - birthDate.getFullYear();

      const monthDiff = today.getMonth() - birthDate.getMonth();
      const dayDiff = today.getDate() - birthDate.getDate();
      if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
        age--;
      }
    }

    // 🔁 تحويل الكائن إلى JSON وإضافة العمر فقط
    const graduateData = graduate.toJSON();
    delete graduateData.birthDate; // 🚫 إزالة تاريخ الميلاد
    graduateData.age = age;        // ✅ إضافة العمر

    logAction({
      level: "info",
      action: "getGraduateById",
      status: "success",
      message: "Graduate fetched successfully",
      userId,
      ip: req.ip
    });

    return res.status(200).json({ graduate: graduateData });

  } catch (err) {
    logAction({
      level: "error",
      action: "getGraduateById",
      status: "fail",
      message: err.message,
      userId,
      ip: req.ip
    });
    return res.status(500).json({ error: err.message });
  }
};


export const createGraduateAndUser = async (req, res) => {
  const t = await sequelize.transaction();
  const createdBy = req.user.id;
console.log(createdBy);
  const {
    firstName,
    lastName,
    nationalId,
    phoneNumber,
    password,
    roleId,
    batchNumber,
    institute,
    major,
    birthDate,
    region,
    graduationDate,
    status,
    socialSecurityNumber,
  } = req.body;

  try {
    // تحقق إن كان المستخدم موجود مسبقًا
    const existingUser = await User.findOne({ where: { nationalId }, transaction: t });
    if (existingUser) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "createGraduate",
        status: "fail",
        message: "User already exists",
        createdBy,
        ip: req.ip,
      });
      return res.status(400).json({ error: "User already exists" });
    }

    // أولاً: أنشئ الـUser
    const user = await User.create(
      { firstName, lastName, nationalId, phoneNumber, roleId, password ,createdBy},
      { transaction: t , createdBy  :createdBy}
    );

    // ثانياً: أنشئ الـGraduate واربطة بالـUser
    const graduate = await Graduate.create(
      {
        batchNumber,
        userId: user.id,
        institute,
        major,
        birthDate,
        region,
        graduationDate,
        status,
        socialSecurityNumber,
      },
      { transaction: t ,createdBy:createdBy}
    );

    // نفّذ العملية كلها معًا
    await t.commit();

    logAction({
      level: "info",
      action: "createGraduate",
      status: "success",
      message: "Graduate and User created successfully",
      createdBy,
      ip: req.ip,
    });

    res.status(201).json({
      message: "Graduate and User created successfully",
      user,
      graduate,
    });
  } catch (error) {
    await t.rollback();
    logAction({
      level: "error",
      action: "createGraduate",
      status: "fail",
      message: error.message,
      createdBy,
      ip: req.ip,
    });
    res.status(500).json({ error: error.message });
  }
};


export const updateGraduateAndUserForPatch = async (req, res) => {
  const t = await sequelize.transaction();
  const updatedBy = req.user.id;
  console.log(`updatedBy : ${updatedBy}`);

  const {
    firstName,
    lastName,
    phoneNumber,
    password,
    roleId,
    batchNumber,
    institute,
    major,
    birthDate,
    region,
    graduationDate,
    status,
    socialSecurityNumber,
  } = req.body;

  let user = null;
  let graduate = null;

  try {
    // ابحث عن الـUser أولًا بناءً على الـnationalId
    user = await User.findByPk(updatedBy);
    if (!user) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "UpdateGraduateAndUserForPatch",
        status: "fail",
        message: "User not found",
        updatedBy,
        ip: req.ip,
        userId: null,
        entityId: null,
      });
      return res.status(404).json({ error: "User not found" });
    }

    // ابحث عن الـGraduate
    graduate = await Graduate.findOne({
      where: { userId: user.id },
      transaction: t,
    });
    if (!graduate) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "UpdateGraduateAndUserForPatch",
        status: "fail",
        message: "Graduate not found",
        updatedBy,
        ip: req.ip,
        userId: user.id,
        entityId: null,
      });
      return res.status(404).json({ error: "Graduate not found" });
    }

    // حدّث بيانات الـUser
    await user.update(
      { firstName, lastName, phoneNumber, password, roleId },
      { transaction: t, updatedBy }
    );

    // حدّث بيانات الـGraduate
    await graduate.update(
      {
        batchNumber,
        institute,
        major,
        birthDate,
        region,
        graduationDate,
        status,
        socialSecurityNumber,
      },
      { transaction: t, updatedBy }
    );

    // نفّذ التحديثات معًا
    await t.commit();

    // سجل نجاح العملية
    logAction({
      level: "info",
      action: "UpdateGraduateAndUserForPatch",
      status: "success",
      message: "Graduate and User updated successfully",
      updatedBy,
      ip: req.ip,
      userId: user.id,
      entityId: graduate.id,
    });

    return res.status(200).json({
      message: "Graduate and User updated successfully",
      user,
      graduate,
    });

  } catch (error) {
    await t.rollback();

    // سجل الخطأ مع حماية من undefined
    logAction({
      level: "error",
      action: "UpdateGraduateAndUserForPatch",
      status: "fail",
      message: error.message,
      updatedBy,
      ip: req.ip,
      userId: user ? user.id : null,
      entityId: graduate ? graduate.id : null,
    });

    return res.status(500).json({ error: error.message });
  }
};
export const updateGraduateAndUser = async (req, res) => {
  const t = await sequelize.transaction();
  const updatedBy = req.user.id;
  const { nationalId } = req.params; // nationalId موجود في User
  const ip = req.ip;

  const {
    firstName,
    lastName,
    phoneNumber,
    password,
    roleId,
    batchNumber,
    institute,
    major,
    birthDate,
    region,
    graduationDate,
    status,
    socialSecurityNumber,
  } = req.body;

  try {
    // ابحث عن الـ User باستخدام nationalId
    const user = await User.findOne({ where: {nationalId : nationalId }, transaction: t });
    if (!user) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "UpdateGraduateAndUser",
        status: "fail",
        message: `User not found with this nationalId ${nationalId}`,
        updatedBy,
        ip,
      });
      return res.status(404).json({ error: "User not found with this nationalId" });
    }

    // ابحث عن الـ Graduate المرتبط بهذا الـ User
    const graduate = await Graduate.findOne({ where: { userId: user.id }, transaction: t });
    if (!graduate) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "UpdateGraduateAndUser",
        status: "fail",
        message: "Graduate not found for this user",
        updatedBy,
        ip,
      });
      return res.status(404).json({ error: "Graduate not found for this user" });
    }

    // حدّث بيانات الـ User
    await user.update(
      { firstName, lastName, phoneNumber, password, roleId },
      { transaction: t }
    );

    // حدّث بيانات الـ Graduate
    await graduate.update(
      {
        batchNumber,
        institute,
        major,
        birthDate,
        region,
        graduationDate,
        status,
        socialSecurityNumber,
      },
      { transaction: t }
    );

    await t.commit();

    logAction({
      level: "info",
      action: "UpdateGraduateAndUser",
      status: "success",
      message: "Graduate and User updated successfully",
      updatedBy,
      ip,
    });

    return res.status(200).json({
      message: "Graduate and User updated successfully",
      user,
      graduate,
    });
  } catch (error) {
    await t.rollback();
    logAction({
      level: "error",
      action: "UpdateGraduateAndUser",
      status: "fail",
      message: error.message,
      updatedBy,
      ip,
    });
    return res.status(500).json({ error: error.message });
  }
};


export const deleteGraduateAndUser = async (req, res) => {
  const t = await sequelize.transaction();
  const deletedBy = req.user.id;
  const { nationalId } = req.params; // nationalId بدل graduateId
  const ip = req.ip;

  try {
    // البحث عن الـUser باستخدام nationalId
    const user = await User.findOne({ where: { nationalId }, transaction: t });
    if (!user) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "deleteGraduateAndUser",
        status: "fail",
        message: `User not found with this nationalId ${nationalId}`,
        deletedBy,
        ip,
      });
      return res.status(404).json({ error: "User not found with this nationalId" });
    }

    // البحث عن الـGraduate المرتبط بهذا الـUser
    const graduate = await Graduate.findOne({ where: { userId: user.id }, transaction: t });
    if (!graduate) {
      await t.rollback();
      logAction({
        level: "warn",
        action: "deleteGraduateAndUser",
        status: "fail",
        message: "Graduate not found for this user",
        deletedBy,
        ip,
      });
      return res.status(404).json({ error: "Graduate not found for this user" });
    }

    // إذا عندك حقل deletedBy (اختياري)
    await graduate.update({ deletedBy }, { transaction: t });
    await graduate.destroy({ transaction: t });

    await user.update({ deletedBy }, { transaction: t });
    await user.destroy({ transaction: t });

    await t.commit();

    logAction({
      level: "info",
      action: "deleteGraduateAndUser",
      status: "success",
      message: "Graduate and User deleted successfully",
      deletedBy,
      ip,
    });

    return res.status(200).json({
      message: "Graduate and User deleted successfully",
    });
  } catch (error) {
    await t.rollback();
    logAction({
      level: "error",
      action: "deleteGraduateAndUser",
      status: "fail",
      message: error.message,
      deletedBy,
      ip,
    });
    return res.status(500).json({ error: error.message });
  }
};

export default {
  getGraduates,
  updateGraduateAndUser,
  deleteGraduateAndUser,
  getGraduateByNationalId,
  createGraduateAndUser,
  getGraduateById,
  updateGraduateAndUserForPatch

};
