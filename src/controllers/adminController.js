const User = require("../models/User");
const Project = require("../models/Project");
const { sendMail } = require("../utils/mailer");
const { professorVerifiedTemplate, studentVerifiedTemplate } = require("../utils/emailTemplates");

exports.getAllProfessors = async (req, res) => {
  const professors = await User.findAll({
    where: { role: "professor" },
    attributes: ["id", "name", "email", "department"],
  });
  res.json(professors);
};

exports.getAllStudents = async (req, res) => {
  const students = await User.findAll({
    where: { role: "student" },
    attributes: ["id", "name", "email", "rollNo", "cpi", "department", "approved"],
  });
  res.json(students);
};

exports.getUnapprovedStudents = async (req, res) => {
  try {
    const students = await User.findAll({
      where: { role: "student", approved: false },
      attributes: ["id", "name", "email", "rollNo", "cpi", "department"],
    });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.approveStudent = async (req, res) => {
  try {
    const student = await User.findByPk(req.params.id);

    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student not found" });
    }

    student.approved = true;
    await student.save();

    // Email (safe wrapped)
    try {
      await sendMail({
        to: student.email,
        subject: "You have been Verified",
        html: studentVerifiedTemplate(student),
      });
    } catch (mailErr) {
      console.error("Mail failed:", mailErr);
    }

    res.json({ message: "Student approved" });

  } catch (err) {
    console.error("Approve error:", err);
    res.status(500).json({ message: err.message });
  }
};


exports.getUnapprovedProfessors = async (req, res) => {
  try {
    const professors = await User.findAll({
      where: { role: "professor", approved: false },
      attributes: ["id", "name", "email", "department"],
    });
    res.json(professors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.approveProfessor = async (req, res) => {
  try {
    const professor = await User.findByPk(req.params.id);
    if (!professor || professor.role !== "professor") {
      return res.status(404).json({ message: "Professor not found" });
    }
    professor.approved = true;

    await sendMail({
      to: professor.email,
      subject: "You have been Verified",
      html: professorVerifiedTemplate
    })

    await professor.save();
    res.json({ message: "Professor approved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllProjects = async (req, res) => {
  const projects = await Project.findAll();
  res.json(projects);
};
