export const adminMiddleware = (req, res, next) => {
  const staffRoles = [
    'admin', 
    'registrar', 
    'finance_officer', 
    'department_head', 
    'student_affairs', 
    'it_support',
    'librarian',
    'hr_staff'
  ];
  
  if (!staffRoles.includes(req.user.role)) {
    return res.status(403).json({ message: "Staff access required" });
  }
  next();
};
