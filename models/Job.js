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
    createdBy:{
    type: DataTypes.INTEGER,
    allowNull: false,
    },//Admin Id that post the job, GradauteId who fills the job and company data that he works for..
    postDate: {
    type: DataTypes.DATE,
    allowNull: true
    },
    updatedBy:{
    type: DataTypes.INTEGER,
    allowNull: true,
    } ,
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
    allowNull: false
    },
    status: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
    isIn: [["مفتوحة", "مغلقة"]]
  }
}
  }, {
  timestamps: true,
  paranoid: true,
  indexes: [
    { fields: ["employer"] },
    { fields: ["jobType"] },
    { fields: ["title"] },
    { fields: ["createdBy"] },
    { fields: ["status"] }
  ]
});
User.hasMany(Job,{foreignKey : "createdBy"}),
Job.belongsTo(User, { foreignKey: 'createdBy' });

  

  
export default Job;
