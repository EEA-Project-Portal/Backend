const RoleChangeRequest = require("../models/RoleChangeRequest");
const User = require("../models/User");
const Project = require("../models/Project");
const ProjectRequest = require("../models/ProjectRequest");
const { sendMail } = require("../utils/mailer");
const { roleChangeTemplate, roleChangeAccepted, roleChangeRejected } = require("../utils/emailTemplates");


exports.requestRoleChange = async (req, res) => {
  try {
    const { requestedRole, reason } = req.body;

    if (requestedRole === req.user.role) {
      return res.status(400).json({
        message: "You already have this role",
      });
    }

    const existing = await RoleChangeRequest.findOne({
      where: {
        user_id: req.user.id,
        status: "pending",
      },
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have a pending request",
      });
    }

    await RoleChangeRequest.create({
      user_id: req.user.id,
      currentRole: req.user.role,
      requestedRole,
      reason,
    });

    const user = await User.findByPk(req.user.id);

    // await sendMail({
    //   to: admin_mail,
    //   subject: "New Role Change Request",
    //   html: roleChangeTemplate(user),
    // });

    res.json({ message: "Role change request submitted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllRequests = async (req, res) => {
  const requests = await RoleChangeRequest.findAll({
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "name", "email", "role"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  res.json(requests);
};

exports.approveRequest = async (req, res) => {
  const request = await RoleChangeRequest.findByPk(req.params.id);

  if (!request || request.status !== "pending") {
    return res.status(404).json({ message: "Request not found" });
  }

  const user = await User.findByPk(request.user_id);

  if (request.currentRole === "student" && request.requestedRole === "professor") {
    await ProjectRequest.destroy({ where: { student_id: user.id } });
  }

  if (request.currentRole === "professor" && request.requestedRole === "student") {
    await Project.destroy({ where: { professor_id: user.id } });
  }

  user.role = request.requestedRole;
  user.approved = request.requestedRole === "student" ? false : true;
  await user.save();

  request.status = "approved";
  await request.save();

  await sendMail({
    to: user.email,
    subject: "Role Change Request Accepted",
    html: roleChangeAccepted,
  });

  await RoleChangeRequest.destroy({ where: { user_id: user.id, status: "approved" } });

  res.json({ message: "Role updated successfully" });
};

exports.rejectRequest = async (req, res) => {
  const request = await RoleChangeRequest.findByPk(req.params.id);

  if (!request) {
    return res.status(404).json({ message: "Request not found" });
  }

  const user = await User.findByPk(request.user_id);

  request.status = "rejected";
  await request.save();

  await sendMail({
    to: user.email,
    subject: "Role Change Request Rejected",
    html: roleChangeRejected,
  });

  await RoleChangeRequest.destroy({ where: { user_id: request.user_id, status: "rejected" } });

  res.json({ message: "Request rejected" });
};
