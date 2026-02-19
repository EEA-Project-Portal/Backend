require("dotenv").config();
require("./cron/otpCleanup");
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", require("./routes/authRoutes"));
app.use("/projects", require("./routes/projectRoutes"));
app.use("/requests", require("./routes/requestRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/role-change", require("./routes/roleChangeRoutes"));
app.use("/announcements", require("./routes/announcementRoutes"));


sequelize.sync().then(() => {
  console.log("Database synced");
  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
});
