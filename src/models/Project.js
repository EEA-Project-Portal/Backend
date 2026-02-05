const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Project = sequelize.define("Project", {
  title: {  
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  prereq : {
    type: DataTypes.TEXT,
  },
  materials: DataTypes.TEXT,
  req_deadline : {
    type: DataTypes.DATE,
  },
  canRequest: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  done : {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

Project.belongsTo(User, {
  foreignKey: "professor_id",
  as: "professor",
  onDelete: "CASCADE",
});

module.exports = Project;
