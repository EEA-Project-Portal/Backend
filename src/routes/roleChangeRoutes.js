const router = require("express").Router();
const authenticateToken = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const controller = require("../controllers/roleChangeController");

router.post("/request", authenticateToken, controller.requestRoleChange);
router.get("/admin", authenticateToken, isAdmin, controller.getAllRequests);
router.post("/admin/approve/:id", authenticateToken, isAdmin, controller.approveRequest);
router.post("/admin/reject/:id", authenticateToken, isAdmin, controller.rejectRequest);

module.exports = router;
