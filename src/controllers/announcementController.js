const Announcement = require("../models/Announcement");
const User = require("../models/User");
const ProjectRequest = require("../models/ProjectRequest");
const Project = require("../models/Project");
const { sendMail } = require("../utils/mailer");
const { announcementTemplate } = require("../utils/emailTemplates");

exports.getProjectAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.findAll({
      where: {
        project_id: req.params.projectId,
      },
      order: [["createdAt", "DESC"]],
    });

    res.json(announcements);
  } catch (err) {
    console.error("Announcement fetch error:", err);
    res.status(500).json({ message: err.message });
  }
};


exports.addAnnouncement = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Professors only" });
    }

    const { title, message } = req.body;

    const announcement = await Announcement.create({
      title,
      message,
      project_id: req.params.projectId,
      professor_id: req.user.id,
    });

    const project = await Project.findByPk(req.params.projectId);

    const approved = await ProjectRequest.findAll({
      where: {
        project_id: req.params.projectId,
        status: "approved",
      },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["email", "name"],
        },
      ],
    });

    for (const reqq of approved) {
      if(!reqq.student) continue;
      await sendMail({
        to: reqq.student.email,
        subject: "New Announcement",
        html: announcementTemplate(project),
      });
    }

    res.status(201).json(announcement);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);

    if (!announcement) {
      return res.status(404).json({ message: "Announcement not found" });
    }

    if (announcement.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await announcement.destroy();

    res.json({ message: "Announcement deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};