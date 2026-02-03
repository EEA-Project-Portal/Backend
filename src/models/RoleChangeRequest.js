const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const RoleChangeRequest = sequelize.define("RoleChangeRequest", {
  currentRole: {
    type: DataTypes.ENUM("student", "professor"),
    allowNull: false,
  },
  requestedRole: {
    type: DataTypes.ENUM("student", "professor"),
    allowNull: false,
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("pending", "approved", "rejected"),
    defaultValue: "pending",
  },
});

RoleChangeRequest.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

module.exports = RoleChangeRequest;
