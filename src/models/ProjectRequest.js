const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Project = require("./Project");
const User = require("./User");

const ProjectRequest = sequelize.define("ProjectRequest", {
  status: {
    type: DataTypes.ENUM("pending", "approved"),
    defaultValue: "pending",
  },
  message: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
});

ProjectRequest.belongsTo(Project, { foreignKey: "project_id" });
ProjectRequest.belongsTo(User, {
  foreignKey: "student_id",
  as: "student",
});

module.exports = ProjectRequest;
