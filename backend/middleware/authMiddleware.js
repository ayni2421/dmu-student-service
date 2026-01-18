
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verify user authentication
export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(401).json({ message: "User not found" });
    req.user = user;
    next();
  } catch (err) {
    // Handle different JWT error types
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ 
        message: "Token expired", 
        code: "TOKEN_EXPIRED" 
      });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        message: "Invalid token", 
        code: "INVALID_TOKEN" 
      });
    }
    // Log unexpected errors only
    console.error("Unexpected auth error:", err);
    res.status(401).json({ message: "Authentication failed" });
  }
};

//  Role-based access control
export const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied – Required roles: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
};

// Admin-only access guard (legacy)
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied – Admins only" });
  }
  next();
};

// Permission-based guards for specific actions
export const canManageUsers = roleGuard('admin', 'hr_staff');
export const canManageRequests = roleGuard('admin', 'registrar', 'department_head', 'student_affairs');
export const canApprovePayments = roleGuard('admin', 'finance_officer');
export const canManageLibrary = roleGuard('admin', 'librarian');
export const canManageIT = roleGuard('admin', 'it_support');
export const canManageFacilities = roleGuard('admin', 'maintenance');
export const canViewSecurity = roleGuard('admin', 'security');
export const canManageAcademics = roleGuard('admin', 'registrar', 'department_head');
export const canManageStudentAffairs = roleGuard('admin', 'student_affairs');
export const canViewFinancialReports = roleGuard('admin', 'finance_officer');
export const canManageDepartments = roleGuard('admin', 'department_head', 'registrar');

export const decodeToken = (token) => jwt.verify(token, process.env.JWT_SECRET);