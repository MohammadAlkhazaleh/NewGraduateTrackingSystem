import { DataTypes } from "sequelize";
import sequelize from "../db.js";
import User from "./User.js";

const Admin = sequelize.define("Admin", {
  adminId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false,
  },
   userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique : true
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
  hooks: {
    beforeCreate: (admin,options) => {
      trimStringFields(admin);
      options.userId = admin.createdBy;
    },
    beforeUpdate: (admin,options) => {
      trimStringFields(admin);
      admin.updatedBy = options.updatedBy;
    },
    beforeDestroy: (admin,options) => {
      admin.deletedBy = options.deletedBy;
  }
}
})
async function trimStringFields(admin) {
 if (admin.department) { 
    admin.department = admin.department.trim();
    }
  }


User.hasOne(Admin, { foreignKey: "userId" });
Admin.belongsTo(User, { foreignKey: "userId" });

export default Admin;