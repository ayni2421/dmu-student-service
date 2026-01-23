import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false, staffOnly = false }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="p-4">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  // Define staff roles
  const staffRoles = [
    'superadmin',
    'admin', 
    'registrar', 
    'finance_officer', 
    'department_head', 
    'student_affairs', 
    'it_support',
    'librarian',
    'hr_staff',
    'security',
    'maintenance'
  ];

  // Check permissions
  if (adminOnly && !['superadmin', 'admin'].includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  if (staffOnly && !staffRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
