const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define("User", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },

  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  role: {
    type: DataTypes.ENUM("student", "professor", "admin"),
    allowNull: false,
  },

  rollNo: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  year: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  
  cpi: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: true,
  },

  resume: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  transcript: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  department: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  approved : {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
});

module.exports = User;
