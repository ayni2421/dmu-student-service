// frontend/src/components/NotificationDropdown.jsx
import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { FaBell } from "react-icons/fa";
import useRealtimeNotifications from "../hooks/useRealtimeNotifications";

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Use the realtime notifications hook for live updates
  const { notifications, unreadCount, loading, markAsRead } = useRealtimeNotifications({ 
    enabled: true 
  });

  // ✅ Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await API.put("/notifications/mark-read");
      // The hook will update automatically
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const formatDate = (iso) => {
    if (!iso) return "";
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="position-relative" ref={dropdownRef}>
      <button
        type="button"
        className="btn btn-outline-light position-relative"
        aria-haspopup="true"
        aria-expanded={open ? "true" : "false"}
        onClick={() => setOpen((v) => !v)}
        tabIndex={0}
        title="Notifications"
      >
        <FaBell />
        {unreadCount > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div
          className="dropdown-menu dropdown-menu-end show shadow-lg"
          style={{
            minWidth: "320px",
            maxWidth: "400px",
            top: "calc(100% + 8px)",
            right: 0,
            position: "absolute",
            zIndex: 1500,
            maxHeight: "500px",
            overflowY: "auto"
          }}
        >
          <div className="dropdown-header d-flex justify-content-between align-items-center py-2 px-3 border-bottom">
            <h6 className="mb-0 fw-bold">Notifications</h6>
            {unreadCount > 0 && (
              <button
                className="btn btn-link text-decoration-none p-0"
                onClick={markAllAsRead}
                title="Mark all as read"
              >
                Mark all read
              </button>
            )}
          </div>
          
          {loading && (
            <div className="text-center py-4">
              <div className="spinner-border spinner-border-sm text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          )}
          
          {!loading && notifications.length === 0 && (
            <div className="text-center py-5 text-muted">
              <FaBell size={32} className="mb-2 opacity-50" />
              <p className="mb-0 small">No notifications</p>
            </div>
          )}
          
          {!loading && notifications.slice(0, 5).map((n) => (
            <div
              key={n.id}
              className={`dropdown-item ${n.read ? '' : 'bg-light'}`}
              style={{ cursor: 'pointer', whiteSpace: 'normal' }}
            >
              <div className="d-flex justify-content-between align-items-start mb-1">
                <strong className="small">{n.title || "Notification"}</strong>
                <div className="d-flex align-items-center gap-2">
                  <small className="text-muted">{formatDate(n.createdAt)}</small>
                  {!n.read && (
                    <button
                      className="btn btn-sm btn-outline-primary"
                      style={{ fontSize: '0.7rem', padding: '0.1rem 0.3rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(n.id);
                      }}
                      title="Mark as read"
                    >
                      ✓
                    </button>
                  )}
                </div>
              </div>
              <p className="mb-1 small text-muted">{n.message}</p>
              {n.link && (
                <Link 
                  to={n.link} 
                  className="small text-primary text-decoration-none"
                  onClick={() => setOpen(false)}
                >
                  View details →
                </Link>
              )}
            </div>
          ))}
          
          {notifications.length > 5 && (
            <div className="dropdown-divider my-0"></div>
          )}
          
          <div className="dropdown-footer text-center py-2 border-top">
            <Link 
              to="/notifications" 
              className="btn btn-link text-decoration-none"
              onClick={() => setOpen(false)}
            >
              View All Notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
