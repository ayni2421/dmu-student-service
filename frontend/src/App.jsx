import React, { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRequestsPage from "./pages/AdminRequestsPage";
import AdminPaymentsPage from "./pages/AdminPaymentsPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import RequestPage from "./pages/RequestPage";
import RequestForm from "./components/RequestForm";
import UserProfilePage from "./pages/UserProfilePage";
import StudentProfilePage from "./pages/StudentProfilePage";
import StudentProfilesPage from "./pages/StudentProfilesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import NotificationsPage from "./pages/NotificationsPage";
import CampusGuidePage from "./pages/CampusGuidePage";
import RegistrarDashboard from "./pages/RegistrarDashboard";

import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
function AppRoutes() {
  const { user } = useContext(AuthContext);

  // Redirect /dashboard to correct page based on role
  const DashboardRedirect = () => {
    if (!user) return <Navigate to="/login" replace />;
    
    // Define staff roles
    const staffRoles = [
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
    
    // Redirect staff to admin dashboard
    if (staffRoles.includes(user.role)) {
      return <Navigate to="/admin" replace />;
    }
    
    // Redirect students to student dashboard
    return <Navigate to="/student-dashboard" replace />;
  };

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/campus-guide" element={<CampusGuidePage />} />

      {/* Role-based dashboard redirect */}
      <Route path="/dashboard" element={<DashboardRedirect />} />

      {/* Student pages */}
      <Route path="/student-dashboard" element={
        <ProtectedRoute>
          <StudentDashboard />
        </ProtectedRoute>
      } />
      <Route path="/submit-request" element={ // New route for submitting requests
        <ProtectedRoute>
          <RequestForm />
        </ProtectedRoute>
      } />
      <Route path="/requests/:id" element={ // Updated route for viewing a single request
        <ProtectedRoute>
          <RequestPage />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <UserProfilePage />
        </ProtectedRoute>
      } />
      <Route path="/student-profile" element={
        <ProtectedRoute>
          <StudentProfilePage />
        </ProtectedRoute>
      } />

      {/* Staff pages - accessible by all staff roles */}
      <Route path="/admin" element={
        <ProtectedRoute staffOnly={true}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/payments" element={
        <ProtectedRoute staffOnly={true}>
          <AdminPaymentsPage />
        </ProtectedRoute>
      } />
      <Route path="/all-requests" element={
        <ProtectedRoute staffOnly={true}>
          <AdminRequestsPage />
        </ProtectedRoute>
      } />
      <Route path="/student-profiles" element={
        <ProtectedRoute staffOnly={true}>
          <StudentProfilesPage />
        </ProtectedRoute>
      } />
      <Route path="/departments" element={
        <ProtectedRoute adminOnly={true}>
          <DepartmentsPage />
        </ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute staffOnly={true}>
          <NotificationsPage />
        </ProtectedRoute>
      } />

    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-fill">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
