const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Project = require("./Project");
const User = require("./User");

const Resource = sequelize.define("Resource", {
  material: {  
    type: DataTypes.STRING,
    allowNull: false,
  }
});

Resource.belongsTo(Project, {
  foreignKey: "project_id",
});

Resource.belongsTo(User, {
  foreignKey: "professor_id",
  as: "professor",
});

module.exports = Resource;
