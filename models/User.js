import { DataTypes } from "sequelize";
import sequelize from "../db.js";
import bcrypt from "bcrypt";
import Graduate from "./Graduate.js";
import Admin from "./Admin.js";
import { createGraduateAndUser } from "../controllers/ctrlGraduates.js";

const SALT_ROUNDS = 10;

const isBcryptHash = (s) => typeof s === "string" && /^\$2[aby]\$\d{2}\$/.test(s);

const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fullName: {
    type: DataTypes.VIRTUAL,
    get() {
      return `${this.firstName} ${this.lastName}`;
    }
  },
  nationalId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: { isNumeric: true, len: [10, 15] }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { len: [8, 100] } 
  },
  roleId: {
    type: DataTypes.INTEGER, // 1 = Admin, 2 = Graduate
    allowNull: false,
  }
  ,
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  updateBy: {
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
  defaultScope: {
    attributes: { exclude: ['password'] }
  },
  hooks: {
  beforeCreate: async (user,options) => {
    if (user.password && !isBcryptHash(user.password)) {
      user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
    }
    user.createdBy =options.createdBy;
   trimStringFields(user);
  },
  beforeUpdate: async (user,options) => {
    if (user.changed('password') && !isBcryptHash(user.password)) {
      user.password = await bcrypt.hash(user.password, SALT_ROUNDS);
      user.updateBy = options.updateBy;
    }
    user.createdBy =options.updateBy;
   trimStringFields(user);
  },
  beforeDestroy: (user,options) => {
    user.deletedBy = options.deletedBy; 
  }
}
});
async function trimStringFields(user) {
  if (user.firstName) {
    user.firstName = user.firstName.trim();
  }
  if (user.lastName) {
    user.lastName = user.lastName.trim();
  }
  if (user.nationalId) {
    user.nationalId = user.nationalId.trim();
  }
  if (user.phoneNumber) {
    user.phoneNumber = user.phoneNumber.trim();
  }
}
User.addScope('withPassword', {
  attributes: { include: ['password'] }
});

User.prototype.checkPassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};
Graduate.belongsTo(User, { foreignKey: "userId", onDelete: "CASCADE" });
User.hasOne(Graduate, { foreignKey: "userId" });
User.hasOne(Admin, { foreignKey: "userId" });
Admin.belongsTo(User, { foreignKey: "userId", onDelete: "CASCADE" });

export default User;
