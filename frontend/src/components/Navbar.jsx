import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { FaBell, FaMoon, FaSun } from "react-icons/fa";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import logo from "../assets/logo.png";
import NotificationDropdown from "./NotificationDropdown";

export default function Navbar() {
  const { user, logout, loading } = useContext(AuthContext);
  const [darkMode, setDarkMode] = React.useState(false);
  const location = useLocation();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle("dark-mode", !darkMode);
  };

  return (
    <nav className={`navbar navbar-expand-lg ${darkMode ? "navbar-dark bg-dark" : "navbar-light bg-white"} sticky-top`}>
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img src={logo} alt="DMU Logo" className="dmu-logo me-2" />
          DMU Service Hub
        </Link>

        <div className="d-flex align-items-center">
          {location.pathname !== "/campus-guide" && (
            <OverlayTrigger
              placement="bottom"
              delay={{ show: 200, hide: 100 }}
              overlay={
                <Tooltip id="campus-guide-tooltip" style={{ fontSize: '0.9rem' }}>
                  <strong>Campus Guide</strong>
                  <div style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                    Buildings, departments, labs, orientation schedules, student services & contacts
                  </div>
                </Tooltip>
              }
            >
              <Link className="btn btn-outline-light me-3" to="/campus-guide">
                Campus Guide
              </Link>
            </OverlayTrigger>
          )}
          {user && !loading ? (
            <>
              <div className="me-3 d-flex align-items-center gap-2" style={{ 
                color: 'var(--primary-blue)', 
                fontWeight: '600',
                fontSize: '1rem'
              }}>
                <span>Welcome, {user.name}</span>
                {/* Removed Unverified badge unless enforced by backend/workflow */}
              </div>

              {/* Student links */}
              {user.role === "student" && (
                <>
                  {location.pathname !== '/' && (
                    <Link className="btn btn-outline-light me-2" to="/">Home</Link>
                  )}
                  <Link className="btn btn-outline-light me-2" to="/student-dashboard">Dashboard</Link>
                </>
              )}

              {/* Admin and Superadmin links */}
              {(user.role === "admin" || user.role === "superadmin") && (
                <>
                  {location.pathname !== '/' && (
                    <Link className="btn btn-outline-light me-2" to="/">Home</Link>
                  )}
                  <Link className="btn btn-outline-light me-2" to="/admin">Dashboard</Link>
                </>
              )}

              {/* Notification Dropdown with realtime updates */}
              <NotificationDropdown />

              <button className="btn btn-outline-light ms-2 me-2" onClick={toggleDarkMode}>
                {darkMode ? <FaSun /> : <FaMoon />}
              </button>

              <button className="btn btn-light" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              {location.pathname !== '/' && (
                <Link className="btn btn-light me-2" to="/">Home</Link>
              )}
              {!loading && (
                <>
                  <Link className="btn btn-light me-2" to="/login">Login</Link>
                  <Link className="btn btn-outline-light" to="/register">Register</Link>
                </>
              )}
              <button className="btn btn-outline-light ms-2" onClick={toggleDarkMode}>
                {darkMode ? <FaSun /> : <FaMoon />}
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
