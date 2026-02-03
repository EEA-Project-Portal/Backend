const cron = require("node-cron");
const { Op } = require("sequelize");
const Otp = require("../models/Otp");

cron.schedule("*/60 * * * *", async () => {
  await Otp.destroy({
    where: {
      expiresAt: { [Op.lt]: new Date() },
    },
  });
  console.log("Expired OTPs cleaned");
});
