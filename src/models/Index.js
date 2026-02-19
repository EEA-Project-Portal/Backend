const Announcement = require("./Announcement");
const Project = require("./Project");
const Resource = require("./Resource");
const User = require("./User");

Project.hasMany(Announcement, {
  foreignKey: "project_id",
});

User.hasMany(Announcement, {
  foreignKey: "professor_id",
  as: "announcements",
});

Project.hasMany(Resource,{
  foreignKey: "project_id",
});

User.hasMany(Resource,{
  foreignKey: "professor_id",
  as: "resources",
});

