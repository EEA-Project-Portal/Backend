const router = require("express").Router();
const authenticateToken = require("../middleware/authMiddleware");
const { isStudent, isProfessor } = require("../middleware/roleMiddleware");
const request = require("../controllers/requestController");

router.post("/project/:id", authenticateToken, isStudent, request.requestProject);
router.post("/approve/:id", authenticateToken, isProfessor, request.approveRequest);
router.post("/decline/:id", authenticateToken, isProfessor, request.declineRequest);
router.delete("/withdraw/:id", authenticateToken, isStudent, request.withdrawRequest);

module.exports = router;
