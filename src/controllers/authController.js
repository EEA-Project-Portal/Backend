const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Otp = require("../models/Otp");
const sendOtp = require("../utils/sendOtp");
const { Op } = require("sequelize");
const emailValidator = require("../utils/emailValidator");
const { studentVerificationTemplate, professorVerificatonTemplate } = require("../utils/emailTemplates");

exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // if (!emailValidator(email)) {
    //   return res.status(400).json({ message: "Only IITK emails are allowed" });
    // }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await Otp.destroy({
      where: { email, purpose: "register" },
    });

    await Otp.create({
      email,
      otp,
      purpose: "register",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await sendOtp(email, otp);

    res.json({ message: "OTP sent successfully", otp: otp });
  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

exports.verifyOtpAndRegister = async (req, res) => {
  try {
    const { name, email, password, role, rollNo, cpi, department, otp } =
      req.body;

    const record = await Otp.findOne({
      where: { email, otp, purpose: "register" },
    });

    if (!record) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (record.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
      rollNo: role === "student" ? rollNo : null,
      cpi: role === "student" ? cpi : null,
      department,
      approved: false,
    });

    await Otp.destroy({
      where: { email, purpose: "register" },
    });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // await sendMail({
    //   to: admin_mail,
    //   subject: role === "student" ? "New Student Registered" : "New Professor Registered",
    //   html: role === "student" ? studentVerificationTemplate(user) : professorVerificatonTemplate(user),
    // });

    res.status(201).json({
      message: "Registration successful",
      token,
      role: user.role,
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const valid = user.role !== "admin" ? await bcrypt.compare(password, user.password) : password === user.password;
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ message: "Login successful", token, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: [
        "id",
        "name",
        "email",
        "role",
        "department",
        "rollNo",
        "cpi",
        "approved",
      ],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updates = {};

    if (req.body.name) updates.name = req.body.name;
    if (req.body.department) updates.department = req.body.department;

    if (user.role === "student") {
      if (req.body.rollNo) updates.rollNo = req.body.rollNo;
      if (req.body.cpi !== undefined) updates.cpi = req.body.cpi;
    }

    await user.update(updates);

    res.json({ message: "Profile updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendForgotPasswordOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!emailValidator(email)) {
      return res.status(400).json({ message: "Only IITK emails are allowed" });
    }

    await Otp.destroy({
      where: { expiresAt: { [Op.lt]: new Date() } },
    });

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingOtp = await Otp.findOne({
      where: { email, purpose: "forgot-password" },
    });

    if (existingOtp && existingOtp.expiresAt > new Date()) {
      return res.status(429).json({
        message: "OTP already sent. Please wait.",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await Otp.destroy({
      where: { email, purpose: "forgot-password" },
    });

    await Otp.create({
      email,
      otp,
      purpose: "forgot-password",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await sendOtp(email, otp);

    res.json({ message: "OTP sent for password reset" });
  } catch (err) {
    console.error("FORGOT OTP ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.verifyForgotPasswordOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const record = await Otp.findOne({
      where: { email, otp, purpose: "forgot-password" },
    });

    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await User.update(
      { password: hashed },
      { where: { email } }
    );

    await Otp.destroy({
      where: { email, purpose: "forgot-password" },
    });

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
