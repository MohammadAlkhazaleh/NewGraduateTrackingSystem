import { DataTypes } from "sequelize";
import sequelize from "../db.js";
import User from "./User.js";

const Admin = sequelize.define("Admin", {
  department: {
    type: DataTypes.STRING,
    allowNull: false,
  },
   userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique : true
  }
}, {
  timestamps: true
});

// العلاقة مع User
User.hasOne(Admin, { foreignKey: "userId" });
Admin.belongsTo(User, { foreignKey: "userId" });

export default Admin;