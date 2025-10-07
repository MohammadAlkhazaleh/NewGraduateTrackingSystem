import { DataTypes } from "sequelize";  
import sequelize from "../db.js";
import Graduate from "./Graduate.js";
import { logAction } from "../utils/logger.js";
import { create } from "domain";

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
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  deletedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
  }
},{
  timestamps: true,
  paranoid: true,
  hooks: {
    beforeCreate: (employmentInfo,options) => {
      createdBy = options.userId;
      trimStringFields(employmentInfo);
    },
    beforeUpdate: (employmentInfo,options) => {
      trimStringFields(employmentInfo);
      updatedBy = options.userId;
    },
    beforeDestroy: (options) => {
      deletedBy = options.userId;
    }
  }
});
async function trimStringFields(employmentInfo) {
  if (employmentInfo.OrderProgressStatus) {
    employmentInfo.OrderProgressStatus = employmentInfo.OrderProgressStatus.trim();
  }
}
    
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
