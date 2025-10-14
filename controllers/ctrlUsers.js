import User from "../models/User.js";
import { logAction } from "../utils/logger.js";

// جلب مستخدم حسب المعرف
const getUserById = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findByPk(userId, {
      attributes: ['userId', 'fullName', 'firstName', 'lastName', 'phoneNumber', 'roleId']
    });

    if (!user) {
      logAction({
        level: "warn",
        action: "getUserById",
        entityId: userId,
        status: "fail",
        message: `User not found`
      });
      return res.status(404).json({ message: "User not found" });
    }

    logAction({
      level: "info",
      action: "getUserById",
      entityId: userId,
      status: "success",
      message: `User fetched successfully`
    });

    res.status(200).json(user);
  } catch (error) {
    logAction({
      level: "error",
      action: "getUserById",
      entityId: userId,
      status: "fail",
      message: error.message
    });
    res.status(500).json({ error: error.message });
  }
};

// إضافة مستخدم جديد
const AddUser = async (req, res) => {
  const createdBy = req.user.id;
  const { firstName, lastName, nationalId, phoneNumber, password, roleId } = req.body;
  try {
    const newUser = await User.create({ firstName, lastName, nationalId, phoneNumber, password, roleId },{createdBy :createdBy});

    logAction({
      level: "info",
      action: "createUser",
      entityId: newUser.id,
      status: "success",
      message: "User created successfully"
    });

    res.status(201).json({
      userId: newUser.id,
      fullName: `${newUser.firstName} ${newUser.lastName}`,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      phoneNumber: newUser.phoneNumber,
      roleId: newUser.roleId
    });
  } catch (error) {
    logAction({
      level: "error",
      action: "createUser",
      status: "fail",
      message: error.message
    });

    if (error.name === "SequelizeUniqueConstraintError") {
      const messages = error.errors.map(e => `${e.path} must be unique.`);
      return res.status(400).json({ errors: messages });
    }
    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map(e => e.message);
      return res.status(400).json({ errors: messages });
    }
    res.status(500).json({ error: error.message });
  }
};

// تحديث مستخدم
const UpdateUser = async (req, res) => {
  const updatedBy = req.user.id;
  const { firstName, lastName, nationalId, phoneNumber, password, roleId } = req.body;

  try {
    const user = await User.findByPk(updatedBy);
    if (!user) {
      logAction({
        level: "warn",
        action: "updateUser",
        entityId: updatedBy,
        status: "fail",
        message: "User not found"
      });
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({ firstName, lastName, nationalId, phoneNumber, password, roleId },{updatedBy:updatedBy});

    logAction({
      level: "info",
      action: "updateUser",
      entityId: updatedBy,
      status: "success",
      message: "User updated successfully"
    });

    res.status(200).json({
      userId: user.id,
      fullName: `${user.firstName} ${user.lastName}`,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      roleId: user.roleId
    });
  } catch (error) {
    logAction({
      level: "error",
      action: "updateUser",
      entityId: updatedBy,
      status: "fail",
      message: error.message
    });
    res.status(500).json({ error: error.message });
  }
};

// حذف مستخدم
const DeleteUser = async (req, res) => {
  const deletedBy = req.user.id;
  try {
    const user = await User.findByPk(deletedBy);
    if (!user) {
      logAction({
        level: "warn",
        action: "deleteUser",
        entityId: deletedBy,
        status: "fail",
        message: "User not found"
      });
      return res.status(404).json({ message: "User not found" });
    }

    await user.destroy({deletedBy : deletedBy});

    logAction({
      level: "info",
      action: "deleteUser",
      entityId: deletedBy,
      status: "success",
      message: "User deleted successfully"
    });

    res.status(204).send();
  } catch (error) {
    logAction({
      level: "error",
      action: "deleteUser",
      entityId: deletedBy,
      status: "fail",
      message: error.message
    });
    res.status(500).json({ error: error.message });
  }
};

// جلب كل المستخدمين
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['firstName', 'lastName', 'fullName', 'phoneNumber', 'roleId'] });

    logAction({
      level: "info",
      action: "getUsers",
      status: "success",
      message: "Fetched all users successfully"
    });

    res.status(200).json(users);
  } catch (error) {
    logAction({
      level: "error",
      action: "getUsers",
      status: "fail",
      message: error.message
    });
    res.status(500).json({ error: error.message });
  }
};

export default { getUserById, AddUser, UpdateUser, DeleteUser, getUsers };
