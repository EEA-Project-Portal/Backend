const router = require("express").Router();
const authenticateToken = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const admin = require("../controllers/adminController");

router.get("/students", authenticateToken, isAdmin, admin.getAllStudents);
router.get("/pending-students", authenticateToken, isAdmin, admin.getUnapprovedStudents);
router.get("/professors", authenticateToken, isAdmin, admin.getAllProfessors);
router.get("/projects", authenticateToken, isAdmin, admin.getAllProjects);
router.get("/pending-professors", authenticateToken, isAdmin, admin.getUnapprovedProfessors);
router.put("/approve-professor/:id", authenticateToken, isAdmin, admin.approveProfessor);
router.put("/approve-student/:id", authenticateToken, isAdmin, admin.approveStudent);

module.exports = router;
