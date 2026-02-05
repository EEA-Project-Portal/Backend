const ProjectRequest = require("../models/ProjectRequest");
const Project = require("../models/Project");
const User = require("../models/User");

exports.requestProject = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Students only" });
    }

    const student = await User.findByPk(req.user.id);

    if (!student.approved) {
      return res.status(403).json({ message: "User not verified by admin" });
    }

    if (req.body.message && req.body.message.length > 200) {
      return res.status(400).json({ message: "Message too long (max 200 characters)" });
    }

    const exists = await ProjectRequest.findOne({
      where: {
        project_id: req.params.id,
        student_id: req.user.id,
      },
    });

    if (exists) {
      return res.status(400).json({ message: "Already requested" });
    }

    const count = await ProjectRequest.count({
      where: { student_id: req.user.id },
    });

    if (count >= 10) {
      return res.status(400).json({ message: "Maximum project limit reached" });
    }

    const project = await Project.findByPk(req.params.id);
    if (project && project.req_deadline) {
      const now = new Date();
      if (now > project.req_deadline) {
        return res.status(400).json({ message: "Request deadline has passed" });
      }
      if (project.canRequest === false) {
        return res.status(400).json({ message: "Requests are no longer accepted for this project" });
      }
    }

    await ProjectRequest.create({
      project_id: req.params.id,
      student_id: req.user.id,
      message: req.body.message,
    });

    res.json({ message: "Project request sent" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.approveRequest = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Professors only" });
    }

    const request = await ProjectRequest.findByPk(req.params.id, {
      include: [{ model: Project }],
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.Project.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await request.update({ status: "approved" });

    res.json({ message: "Request approved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.declineRequest = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Professors only" });
    }

    const request = await ProjectRequest.findByPk(req.params.id, {
      include: [{ model: Project }],
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.Project.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await request.destroy();

    res.json({ message: "Request declined" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.withdrawRequest = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Students only" });
    }

    const deleted = await ProjectRequest.destroy({
      where: {
        project_id: req.params.id,
        student_id: req.user.id,
        status: "pending",
      },
    });

    if (!deleted) {
      return res.status(404).json({ message: "Request not found or already processed" });
    }

    res.json({ message: "Request withdrawn" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
