// frontend/src/pages/StudentDashboard.jsx
import React, { useState, useEffect, useContext, useMemo } from "react";
import { Card, Row, Col, Table, Button, Spinner, Toast, ToastContainer, Badge, Alert } from "react-bootstrap";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";
import useRealtimeNotifications from "../hooks/useRealtimeNotifications";
import { FaBell, FaCheckCircle, FaInfoCircle } from "react-icons/fa";

export default function StudentDashboard() {
  const { user, loading: authLoading } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [academicSummary, setAcademicSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState(null);
  const {
    notifications,
    unreadCount,
    latestNotification,
    dismissLatest,
    markAsRead,
    loading: loadingNotifications,
  } = useRealtimeNotifications({ enabled: Boolean(user) });

  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";

  const formatType = useMemo(
    () => (type) => {
      if (!type) return "General";
      return type
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
    },
    []
  );

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await API.get("/student/requests");
        setRequests(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingRequests(false);
      }
    };

    const fetchSummary = async () => {
      setLoadingSummary(true);
      setSummaryError(null);
      try {
        const res = await API.get("/student/academic-summary");
        setAcademicSummary(res.data);
      } catch (err) {
        console.error("Failed to load academic summary:", err);
        setSummaryError("We could not load your academic snapshot. Please verify your student profile.");
      } finally {
        setLoadingSummary(false);
      }
    };

    fetchRequests();
    fetchSummary();
  }, []);

  // Compute stats
  const totalRequests = requests.length;
  const pendingRequests = requests.filter((r) => (r.status || "").toLowerCase() === "pending").length;
  const completedRequests = requests.filter((r) => {
    const status = (r.status || "").toLowerCase();
    return ["completed", "ready_for_pickup", "ready"].includes(status);
  }).length;

  if (authLoading) {
    return (
      <div className="container my-5 text-center">
        <Spinner animation="border" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container my-4">
      {/* Welcome Header */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h2 className="mb-1">Welcome, {user.name}!</h2>
            <p className="text-muted mb-0">ID: {user.studentId || academicSummary?.studentId || "—"}</p>
          </div>
          <Link to="/student-profile" className="btn btn-outline-primary">
            <i className="fas fa-user me-2"></i>Profile
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <Row className="mb-4 g-3">
        <Col md={3} xs={6}>
          <Card className="shadow-sm border-0 h-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Card.Body className="text-center text-white p-3">
              <div className="display-4 fw-bold mb-1">{totalRequests}</div>
              <div className="small">Total Requests</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} xs={6}>
          <Card className="shadow-sm border-0 h-100" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <Card.Body className="text-center text-white p-3">
              <div className="display-4 fw-bold mb-1">{pendingRequests}</div>
              <div className="small">Pending</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} xs={6}>
          <Card className="shadow-sm border-0 h-100" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Card.Body className="text-center text-white p-3">
              <div className="display-4 fw-bold mb-1">{completedRequests}</div>
              <div className="small">Completed</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} xs={6}>
          <Card className="shadow-sm border-0 h-100" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <Card.Body className="text-center text-white p-3">
              <div className="display-4 fw-bold mb-1">{unreadCount}</div>
              <div className="small">Notifications</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Academic Info & Quick Actions */}
      <Row className="mb-4 g-3">
        <Col lg={8}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <h5 className="mb-3">Academic Info</h5>
              {loadingSummary ? (
                <div className="text-center py-4">
                  <Spinner animation="border" variant="primary" size="sm" />
                </div>
              ) : summaryError ? (
                <Alert variant="warning" className="mb-0">
                  <small>{summaryError} <Link to="/student-profile" className="alert-link">Update now</Link></small>
                </Alert>
              ) : academicSummary ? (
                <Row className="g-3">
                  <Col md={4}>
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <div className="text-muted small mb-1">Program</div>
                      <div className="fw-bold">{academicSummary.program || academicSummary.department || "—"}</div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <div className="text-muted small mb-1">Year</div>
                      <div className="fw-bold">Year {academicSummary.currentYear || academicSummary.year || "—"}</div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="p-3 rounded" style={{ background: '#f8f9fa' }}>
                      <div className="text-muted small mb-1">Semester</div>
                      <div className="fw-bold">Sem {academicSummary.currentSemester || academicSummary.semester || "—"}</div>
                    </div>
                  </Col>
                </Row>
              ) : (
                <div className="text-center py-4">
                  <Link to="/student-profile" className="btn btn-primary">Complete Profile</Link>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <h5 className="mb-3">Quick Actions</h5>
              <div className="d-grid gap-2">
                {user?.role === 'student' && (
                  <Link to="/submit-request" className="btn btn-primary">
                    <i className="fas fa-plus me-2"></i>New Request
                  </Link>
                )}
                <Link to="/notifications" className="btn btn-outline-secondary">
                  <i className="fas fa-bell me-2"></i>Notifications {unreadCount > 0 && <Badge bg="danger">{unreadCount}</Badge>}
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Requests */}
      <Card className="mb-4 shadow-sm border-0">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Recent Requests</h5>
            <Link to="/submit-request" className="btn btn-sm btn-primary">
              <i className="fas fa-plus me-1"></i>New
            </Link>
          </div>
          {loadingRequests ? (
            <div className="text-center py-4"><Spinner animation="border" variant="primary" /></div>
          ) : requests.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
              <p className="text-muted">No requests yet</p>
              <Link to="/submit-request" className="btn btn-primary">Submit Your First Request</Link>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 5).map((req) => (
                    <tr key={req.id}>
                      <td className="fw-semibold">{req.RequestType?.name || "—"}</td>
                      <td>
                        <Badge bg={
                          req.status === "Approved" || req.status === "accepted" ? "success" :
                          req.status === "Rejected" || req.status === "denied" ? "danger" :
                          req.status === "pending" ? "warning" : "secondary"
                        }>
                          {req.status || "pending"}
                        </Badge>
                      </td>
                      <td className="text-muted small">{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td className="text-end">
                        <Link to={`/requests/${req.id}`} className="btn btn-sm btn-outline-primary">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Notifications */}
      <Card className="mb-4 shadow-sm border-0">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">
              Notifications
              {unreadCount > 0 && <Badge bg="danger" className="ms-2">{unreadCount}</Badge>}
            </h5>
            <Link to="/notifications" className="btn btn-sm btn-outline-secondary">View All</Link>
          </div>
          {loadingNotifications ? (
            <div className="text-center py-4"><Spinner animation="border" variant="primary" /></div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-bell-slash fa-3x text-muted mb-3"></i>
              <p className="text-muted">No notifications</p>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {notifications.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className={`list-group-item px-0 ${n.read ? '' : 'bg-light'}`}
                >
                  <div className="d-flex gap-3">
                    <div
                      className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                        n.read ? "bg-secondary bg-opacity-25 text-secondary" : "bg-primary text-white"
                      }`}
                      style={{ width: "40px", height: "40px" }}
                    >
                      {n.read ? <FaCheckCircle size={18} /> : <FaBell size={18} />}
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <h6 className="mb-0 fw-semibold">{n.title || "Notification"}</h6>
                        <small className="text-muted">{new Date(n.createdAt).toLocaleDateString()}</small>
                      </div>
                      <p className="mb-1 text-muted small">{n.message}</p>
                      {n.link && (
                        <Link to={n.link} className="small">View details →</Link>
                      )}
                    </div>
                    {!n.read && (
                      <Button variant="link" size="sm" className="text-decoration-none" onClick={() => markAsRead(n.id)}>
                        <i className="fas fa-check"></i>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>


      <ToastContainer position="bottom-end" className="p-3">
        <Toast
          bg="primary"
          onClose={dismissLatest}
          show={Boolean(latestNotification)}
          delay={5000}
          autohide
        >
          <Toast.Header closeButton={true}>
            <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" style={{ width: 28, height: 28 }}>
              <FaInfoCircle size={14} />
            </div>
            <strong className="me-auto">
              {latestNotification?.title || "New Notification"}
            </strong>
            <small className="text-muted">
              {latestNotification
                ? new Date(latestNotification.createdAt).toLocaleTimeString()
                : ""}
            </small>
          </Toast.Header>
          <Toast.Body className="text-white">
            <div>{latestNotification?.message}</div>
            {latestNotification?.link && (
              <Link
                to={latestNotification.link}
                className="text-white text-decoration-underline d-block mt-2"
                onClick={dismissLatest}
              >
                View details
              </Link>
            )}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}
