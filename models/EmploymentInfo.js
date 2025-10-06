import { DataTypes } from "sequelize";  
import sequelize from "../db.js";
import Graduate from "./Graduate.js";
import { logAction } from "../utils/logger.js";

// تعريف الموديل
const EmploymentInfo = sequelize.define("EmploymentInfo", {
  id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  GraduateId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  JobId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  OrderProgressStatus: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "تم التقدم",
    validate: {
    isIn: [["تم التقدم", "تم القبول", "تم إنهاء العمل"]]
  }
  },
  StartDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  EndDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
});

// ✅ إضافة الـ Hooks بشكل صحيح
EmploymentInfo.afterCreate((employmentInfo, options) => {
  const message =
    options.hooksMessage ||
    `EmploymentInfo created with ID: ${employmentInfo.id}`;
  const ip = options.ip || "N/A";
  logAction({
    level: "info",
    action: "Create EmploymentInfo",
    status: "success",
    message,
    userId: employmentInfo.GraduateId,
    ip,
  });
});

EmploymentInfo.afterUpdate((employmentInfo, options) => {
  const message =
    options.hooksMessage ||
    `EmploymentInfo updated with ID: ${employmentInfo.id}`;
  const ip = options.ip || "N/A";
  logAction({
    level: "info",
    action: "Update EmploymentInfo",
    status: "success",
    message,
    userId: employmentInfo.GraduateId,
    ip,
  });
});

// ⚠️ الصحيح هو afterDestroy مش afterDelete
EmploymentInfo.afterDestroy((employmentInfo, options) => {
  const message =
    options.hooksMessage ||
    `EmploymentInfo deleted with ID: ${employmentInfo.id}`;
  const ip = options.ip || "N/A";
  logAction({
    level: "info",
    action: "Delete EmploymentInfo",
    status: "success",
    message,
    userId: employmentInfo.GraduateId,
    ip,
  });
});

// العلاقات
Graduate.hasMany(EmploymentInfo, { foreignKey: "GraduateId" });
EmploymentInfo.belongsTo(Graduate, { foreignKey: "GraduateId" });

export default EmploymentInfo;
