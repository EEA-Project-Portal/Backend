exports.isStudent = (req, res, next) => {
  if (req.user.role !== "student")
    return res.status(403).json({ message: "Students only" });
  next();
};

exports.isProfessor = (req, res, next) => {
  if (req.user.role !== "professor")
    return res.status(403).json({ message: "Professors only" });
  next();
};

exports.isAdmin = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admins only" });
  next();
};
