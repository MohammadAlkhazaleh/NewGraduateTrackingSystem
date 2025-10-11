import {DataTypes} from "sequelize"
import Sequlize from "../db.js"
import User from "./User.js"

const Job = Sequlize.define("Job", {
  jobId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
    title: {    
    type: DataTypes.STRING,
    allowNull: false,
    },
    description: {
    type: DataTypes.TEXT,
    allowNull: true,
    },
    location: {
    type: DataTypes.STRING,
    allowNull: true,
    },
    salary: {
    type: DataTypes.STRING,
    allowNull : true,
    },
    employer: {
    type: DataTypes.STRING,
    allowNull: false,
    },
    priority: {
    type: DataTypes.STRING,
    allowNull: true,
    },
    requirements: {
    type: DataTypes.TEXT,
    allowNull: true,
    },
    jobType:{
    type: DataTypes.STRING,
    allowNull: false,
    },
    postDate: {
    type: DataTypes.DATE,
    allowNull: true
    },
    
    applicationDeadline: {
    type: DataTypes.DATE,
    allowNull: true
    },
    workType: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
    isIn: [["دوام كامل 40ساعة اسبوعيا", "دوام جزئي 20 ساعه اسبوعيا","دوام مرن","عمل عن بعد"]]// 👈 هنا التحقق يتم عبر Sequelize وليس SQL Server
  }
    },
    companyURL: {
    type: DataTypes.STRING,
    allowNull: true
    },
    status: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
    isIn: [["مفتوحة", "مغلقة"]]
  },
  createdBy: {
  type: DataTypes.INTEGER,
  allowNull: true, // ✅ مهم جداً لـ SET NULL
  references: {
    model: "Users",
    key: "userId"
  },
  onDelete: "SET NULL",
  onUpdate: "CASCADE"
},//Admin Id that post the job, GradauteId who fills the job and company data that he works for..
    
    updatedBy:{
    type: DataTypes.INTEGER,
    allowNull: true,
    },
    deletedBy:{
    type: DataTypes.INTEGER,
    allowNull: true,
    }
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
    { fields: ["employer"] },
    { fields: ["jobType"] },
    { fields: ["title"] },
    { fields: ["createdBy"] },
    { fields: ["status"] }
  ]
});
async function trimStringFields(job) {
  if (job.title) {
    job.title = job.title.trim();
  } 
  if (job.location) {
    job.location = job.location.trim();
  }
  if (job.employer) {
    job.employer = job.employer.trim();
  }
  if (job.salary) {
    job.salary = job.salary.trim();
  }
  if (job.priority) {
    job.priority = job.priority.trim();
  }
  if (job.jobType) {
    job.jobType = job.jobType.trim();
  }
  if (job.workType) {
    job.workType = job.workType.trim();
  }
  if (job.companyURL) {
    job.companyURL = job.companyURL.trim();
  }
}
User.hasMany(Job,{foreignKey : "createdBy"}),
Job.belongsTo(User, { foreignKey: 'createdBy' });

  

  
export default Job;
