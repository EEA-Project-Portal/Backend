const router = require("express").Router();
const authenticateToken = require("../middleware/authMiddleware");
const { isProfessor, isStudent } = require("../middleware/roleMiddleware");
const project = require("../controllers/projectController");

router.post("/", authenticateToken, isProfessor, project.addProject);
router.get("/", authenticateToken, project.getAllProjects);
router.get("/my-projects", authenticateToken, isProfessor, project.getAllOwnedProjects);
router.put("/:id", authenticateToken, isProfessor, project.updateProject);
router.delete("/:id", authenticateToken, isProfessor, project.deleteProject);
router.get("/approved-students/:id", authenticateToken, isProfessor, project.getApprovedStudents);
router.get("/pending-requests/:id", authenticateToken, isProfessor, project.getPendingRequests);
router.get("/approved", authenticateToken, isStudent, project.getApprovedProjects);
router.get("/pending", authenticateToken, isStudent, project.getPendingProjects);

module.exports = router;
