const router = require("express").Router();
const auth = require("../controllers/authController");
const authenticateToken = require("../middleware/authMiddleware");

router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOtpAndRegister); 
router.post("/login", auth.login);
router.get("/profile", authenticateToken, auth.getMe);
router.put("/profile", authenticateToken, auth.updateProfile); 
router.post("/forgot-password/send-otp", auth.sendForgotPasswordOtp);
router.post("/forgot-password/verify-otp", auth.verifyForgotPasswordOtp);

module.exports = router;
