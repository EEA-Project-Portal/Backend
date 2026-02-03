const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Project = sequelize.define("Project", {
  title: DataTypes.STRING,
  description: DataTypes.TEXT,
  materials: DataTypes.TEXT,
});

Project.belongsTo(User, {
  foreignKey: "professor_id",
  as: "professor",
  onDelete: "CASCADE",
});

module.exports = Project;
