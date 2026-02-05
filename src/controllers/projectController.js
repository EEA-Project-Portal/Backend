const Project = require("../models/Project");
const ProjectRequest = require("../models/ProjectRequest");
const User = require("../models/User");

exports.addProject = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can add projects" });
    }

    if (!req.user.approved) {
      return res.status(403).json({ message: "Professor not verified" });
    }

    const project = await Project.create({
      title: req.body.title,
      description: req.body.description,
      prereq: req.body.prereq,
      req_deadline: req.body.req_deadline,
      materials: req.body.materials,
      professor_id: req.user.id,
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can update projects" });
    }

    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await project.update({
      title: req.body.title,
      description: req.body.description,
      materials: req.body.materials,
    });

    res.json({ message: "Project updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.findAll({
      include: [
        {
          model: User,
          as: "professor",
          attributes: ["id", "name", "email", "department"],
        },
      ],
    });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllPastProjects = async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: { done: true },
      include: [
        {
          model: User,
          as: "professor",
          attributes: ["id", "name", "email", "department"],
        },
      ],
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//For Students

exports.getPastProjectsByProfessor = async (req, res) => {
  try {

    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Students only" });
    }

    const projects = await Project.findAll({
      where: { done: true, professor_id: req.params.professorId },
      include: [
        {
          model: User,
          as: "professor",
          attributes: ["id", "name", "email", "department"],
        },
      ],
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyPastProjects = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Students only" });
    }

    const projectRequests = await ProjectRequest.findAll({
      where: { student_id: req.user.id, status: "approved" },
      include: [
        {
          model: Project,
          attributes: ["id", "title", "description", "prereq", "req_deadline", "materials", "done"],
        },
      ],
    });

    const pastProjects = projectRequests.filter((pr) => pr.Project.done).map((pr) => pr.Project);

    res.json(pastProjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//For Professors

exports.getMyOfferedPastProjects = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can view their projects" });
    }

    const projects = await Project.findAll({
      where: { done: true, professor_id: req.user.id },
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStudentPastProjects = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can view student's past projects" });
    }

    const projectRequests = await ProjectRequest.findAll({
      where: { status: "approved", student_id: req.params.studentId },
      include: [
        {
          model: Project,
          where: { done: true },
        },
      ],
    });

    const pastProjects = projectRequests.map((pr) => pr.Project);

    res.json(pastProjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllOwnedProjects = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can view their projects" });
    }

    const projects = await Project.findAll({
      where: { professor_id: req.user.id },
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can delete projects" });
    }

    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await project.destroy();

    await ProjectRequest.destroy({
      where: { project_id: req.params.id },
    });

    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getApprovedStudents = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can view students" });
    }

    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const students = await ProjectRequest.findAll({
      where: { project_id: req.params.id, status: "approved" },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "name", "email", "department", "rollNo", "cpi"],
        },
      ],
    });

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPendingRequests = async (req, res) => {
  try {
    if (req.user.role !== "professor") {
      return res.status(403).json({ message: "Only professors can view requests" });
    }

    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.professor_id !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const requests = await ProjectRequest.findAll({
      where: { project_id: req.params.id, status: "pending" },
      include: [
        {
          model: User,
          as: "student",
          attributes: ["id", "name", "email", "department", "rollNo", "cpi"],
        },
      ],
    });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getApprovedProjects = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Students only" });
    }

    const p = await ProjectRequest.findAll({
      where: { student_id: req.user.id, status: "approved" },
      include: [{ model: Project }],
    });

    const projects = p.map((pr) => pr.Project);
    
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPendingProjects = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Students only" });
    }

    const p = await ProjectRequest.findAll({
      where: { student_id: req.user.id, status: "pending" },
      include: [{ model: Project }],
    });

    const projects = p.map((pr) => pr.Project);

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};