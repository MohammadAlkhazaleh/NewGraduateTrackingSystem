import { DataTypes } from "sequelize";
import sequelize from "../db.js";

const Graduate = sequelize.define("Graduate", {
  Id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  batchNumber: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  userId: {  
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  institute: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  major: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  birthDate: {
    type: DataTypes.DATE,
    allowNull: true, // تجنب الخطأ عند إضافة عمود جديد على جدول موجود
  },
  region: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
    isIn: [['يبحث عن عمل', 'عمل حر', 'موظف']]// 👈 هنا التحقق يتم عبر Sequelize وليس SQL Server
  }
}
  ,
  graduationDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  socialSecurityNumber: {
    type: DataTypes.STRING,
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
}, {
  timestamps: true, 
  paranoid: true,
   hooks :{
  beforeCreate: (job,options) => {
      trimStringFields(job);
      job.createdBy =options.createdBy;
   },
  beforeUpdate: (job,options) => {
      trimStringFields(job);
      job.updatedBy =options.updatedBy;
   },
   beforeDestroy: (job,options) => {
      job.deletedBy = options.deletedBy;
   }},
     indexes: [
    { fields: ["userId"] },
    { fields: ["batchNumber"] },
    { fields: ["region"] }
  ]
});
async function trimStringFields(graduate) {
  if (graduate.batchNumber) {
    graduate.batchNumber = graduate.batchNumber.trim();
  }
  if (graduate.institute) {
    graduate.institute = graduate.institute.trim();
  } 
  if (graduate.major) {
    graduate.major = graduate.major.trim();
  }
  if (graduate.region) {
    graduate.region = graduate.region.trim();
  }
  if (graduate.status) {
    graduate.status = graduate.status.trim();
  }
  if (graduate.socialSecurityNumber) {
    graduate.socialSecurityNumber = graduate.socialSecurityNumber.trim();
  }
  
}
export default Graduate;
