const cron = require("node-cron");
const { Op } = require("sequelize");
const Project = require("../models/Project");

cron.schedule("0 0 * * *", async () => {
  await Project.update(
    { canRequest: false },
    { where: { req_deadline: { [Op.lt]: new Date() } } }
  );

  console.log("Project requests disabled for past deadlines");
});
