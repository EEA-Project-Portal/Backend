const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Project = require("./Project");
const User = require("./User");

const Announcement = sequelize.define("Announcement", {
  title: {  
    type: DataTypes.STRING,
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
});

Announcement.belongsTo(Project, {
  foreignKey: "project_id",
});

Announcement.belongsTo(User, {
  foreignKey: "professor_id",
  as: "professor",
});

module.exports = Announcement;
