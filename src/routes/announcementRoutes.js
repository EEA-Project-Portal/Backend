const router = require("express").Router();
const authenticateToken = require("../middleware/authMiddleware");
const announcement = require("../controllers/announcementController");

router.get("/project/:projectId",authenticateToken,announcement.getProjectAnnouncements);
router.post("/project/:projectId",authenticateToken,announcement.addAnnouncement);
router.delete("/:id",authenticateToken,announcement.deleteAnnouncement);

module.exports = router;
