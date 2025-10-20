import { DataTypes } from "sequelize";  
import sequelize from "../db.js";
import Graduate from "./Graduate.js";
import { logAction } from "../utils/logger.js";
import Job from "./Job.js";

// تعريف الموديل
const EmploymentInfo = sequelize.define("EmploymentInfo", {
  id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  graduateId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  orderProgressStatus: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
    isIn: [["تم التقدم", "تم القبول", "تم إنهاء العمل"]]
  }
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  endDate: {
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
      employmentInfo.createdBy = employmentInfo.createdBy || options.userId;
      trimStringFields(employmentInfo);
    },
    beforeUpdate: (employmentInfo,options) => {
      trimStringFields(employmentInfo);
      employmentInfo.updatedBy = employmentInfo.updatedBy ||options.userId;
      employmentInfo.updatedBy = options.userId;
    },
    beforeDestroy: (options) => {
      employmentInfo.deletedBy = options.userId;
    }
  }
});
async function trimStringFields(employmentInfo) {
  if (employmentInfo.orderProgressStatus) {
    employmentInfo.OrderProgressStatus = employmentInfo.orderProgressStatus.trim();
  }
}
    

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
    userId: employmentInfo.graduateId,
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
    userId: employmentInfo.graduateId,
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
    userId: employmentInfo.graduateId,
    ip,
  });
});

// العلاقات
Graduate.hasMany(EmploymentInfo, { foreignKey: "graduateId" });
EmploymentInfo.belongsTo(Graduate, { foreignKey: "graduateId" });
Job.hasMany(EmploymentInfo, { foreignKey: "jobId" });
EmploymentInfo.belongsTo(Job, { foreignKey: "jobId" });

export default EmploymentInfo;
