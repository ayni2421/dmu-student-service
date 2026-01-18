// frontend/src/pages/AdminDashboard.jsx
import { useEffect, useState, useContext, useMemo } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import { Toast, ToastContainer, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import useRealtimeNotifications from "../hooks/useRealtimeNotifications";
import { 
  FaBell, 
  FaCreditCard, 
  FaChartLine,
  FaUserGraduate,
  FaFileInvoiceDollar,
  FaTasks,
  FaExclamationTriangle,
  FaCheckCircle
} from "react-icons/fa";

const getRoleName = (role) => {
  const roleNames = {
    admin: 'System Administrator',
    registrar: 'Academic Registrar',
    finance_officer: 'Finance Officer',
    department_head: 'Department Head',
    student_affairs: 'Student Affairs',
    it_support: 'IT Support',
    librarian: 'Librarian',
    security: 'Security',
    maintenance: 'Maintenance',
    hr_staff: 'Human Resources'
  };
  return roleNames[role] || 'Staff';
};

const getRolePermissions = (role) => {
  const permissions = {
    admin: ['requests', 'payments', 'students', 'departments', 'notifications', 'system'],
    registrar: ['requests', 'students', 'notifications'], // Academic records only
    finance_officer: ['payments', 'notifications'], // Payments only
    department_head: ['requests', 'notifications'], // Department requests only
    student_affairs: ['requests', 'notifications'], // Student services only
    it_support: ['notifications'], // Notifications only
    librarian: ['notifications'], // Notifications only
    security: ['notifications'], // Notifications only
    maintenance: ['notifications'], // Notifications only
    hr_staff: ['notifications'] // Notifications only
  };
  return permissions[role] || ['notifications'];
};

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { unreadCount, latestNotification, dismissLatest } = useRealtimeNotifications({
    enabled: Boolean(user),
  });

  const userPermissions = getRolePermissions(user?.role);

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
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      console.log("Fetching data for role:", user?.role);

      const promises = [];
      
      // Only fetch students if user has permission
      if (userPermissions.includes('students')) {
        promises.push(API.get("/admin/students").catch(err => {
          console.warn("Students API failed:", err.message);
          return { data: [] };
        }));
      } else {
        promises.push(Promise.resolve({ data: [] }));
      }

      // Only fetch requests if user has permission
      if (userPermissions.includes('requests')) {
        promises.push(API.get("/admin/requests").catch(err => {
          console.warn("Requests API failed:", err.message);
          return { data: [] };
        }));
      } else {
        promises.push(Promise.resolve({ data: [] }));
      }

      const [sRes, rRes] = await Promise.all(promises);

      // Only fetch payments if user has permission
      let paymentsData = [];
      if (userPermissions.includes('payments')) {
        try {
          const pRes = await API.get("/admin/payments");
          paymentsData = Array.isArray(pRes.data) ? pRes.data : [];
        } catch (paymentErr) {
          console.warn("Payments API failed:", paymentErr.message);
        }
      }

      setStudents(Array.isArray(sRes.data) ? sRes.data : sRes.data.students || []);
      setRequests(Array.isArray(rRes.data) ? rRes.data : rRes.data.requests || []);
      setPayments(paymentsData);
    } catch (err) {
      console.error("Failed to load data", err);
      setError(`Failed to load data: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container mt-5">Loading admin data...</div>;
  if (error) return <div className="container mt-5 text-danger">{error}</div>;

  const pendingRequests = requests.filter(r => (r.status || "").toLowerCase() === "pending").length;
  const pendingPayments = payments.filter(p => ["pending", "processing"].includes(p.payment_status)).length;

  return (
    <div className="sidebar-dashboard">
      {/* Left Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <FaChartLine size={32} />
            <span>DMU Admin</span>
          </div>
        </div>
        
        <div className="user-profile">
          <div className="user-avatar">
            <FaUserGraduate size={24} />
          </div>
          <div className="user-info">
            <h4>{user?.name}</h4>
            <p>{getRoleName(user?.role)}</p>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <div className="nav-section">
            <h5>Main</h5>
            <ul>
              {userPermissions.includes('requests') && (
                <li>
                  <Link to="/all-requests" className="nav-link">
                    <FaTasks size={18} />
                    <span>Requests</span>
                    {pendingRequests > 0 && (
                      <Badge bg="warning" className="nav-badge">
                        {pendingRequests}
                      </Badge>
                    )}
                  </Link>
                </li>
              )}
              
              {userPermissions.includes('payments') && (
                <li>
                  <Link to="/admin/payments" className="nav-link">
                    <FaCreditCard size={18} />
                    <span>Payments</span>
                    {pendingPayments > 0 && (
                      <Badge bg="info" className="nav-badge">
                        {pendingPayments}
                      </Badge>
                    )}
                  </Link>
                </li>
              )}
              
              {userPermissions.includes('students') && (
                <li>
                  <Link to="/student-profiles" className="nav-link">
                    <FaUserGraduate size={18} />
                    <span>Students</span>
                  </Link>
                </li>
              )}
              
              {userPermissions.includes('departments') && (
                <li>
                  <Link to="/departments" className="nav-link">
                    <FaFileInvoiceDollar size={18} />
                    <span>Departments</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>
          
          <div className="nav-section">
            <h5>System</h5>
            <ul>
              <li>
                <Link to="/notifications" className="nav-link">
                  <FaBell size={18} />
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <Badge bg="primary" className="nav-badge">
                      {unreadCount}
                    </Badge>
                  )}
                </Link>
              </li>
              
              {userPermissions.includes('system') && (
                <li>
                  <Link to="/admin/system" className="nav-link">
                    <FaChartLine size={18} />
                    <span>Settings</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        <div className="content-header">
          <h1>Dashboard Overview</h1>
          <p>Welcome back, {user?.name}. Here's what's happening today.</p>
        </div>
        
        <div className="stats-grid">
          {userPermissions.includes('students') && (
            <div className="stat-card">
              <div className="stat-icon students">
                <FaUserGraduate size={24} />
              </div>
              <div className="stat-content">
                <h3>{students.length}</h3>
                <p>Total Students</p>
              </div>
            </div>
          )}
          
          {userPermissions.includes('requests') && (
            <div className="stat-card">
              <div className="stat-icon requests">
                <FaTasks size={24} />
              </div>
              <div className="stat-content">
                <h3>{requests.length}</h3>
                <p>All Requests</p>
              </div>
            </div>
          )}
          
          {userPermissions.includes('requests') && (
            <div className={`stat-card ${pendingRequests > 0 ? 'urgent' : ''}`}>
              <div className="stat-icon pending">
                {pendingRequests > 0 ? <FaExclamationTriangle size={24} /> : <FaCheckCircle size={24} />}
              </div>
              <div className="stat-content">
                <h3>{pendingRequests}</h3>
                <p>Pending Requests</p>
              </div>
            </div>
          )}
          
          {userPermissions.includes('payments') && (
            <div className="stat-card">
              <div className="stat-icon payments">
                <FaCreditCard size={24} />
              </div>
              <div className="stat-content">
                <h3>{pendingPayments}</h3>
                <p>Pending Payments</p>
              </div>
            </div>
          )}
          
          <div className="stat-card">
            <div className="stat-icon notifications">
              <FaBell size={24} />
            </div>
            <div className="stat-content">
              <h3>{unreadCount}</h3>
              <p>Notifications</p>
            </div>
          </div>
        </div>
        
        <div className="dashboard-widgets">
          <div className="widget">
            <div className="widget-header">
              <h3>Recent Activity</h3>
            </div>
            <div className="widget-content">
              <div className="activity-item">
                <div className="activity-icon success">
                  <FaCheckCircle />
                </div>
                <div className="activity-text">
                  <strong>System Status</strong>
                  <p>All services are running normally</p>
                </div>
              </div>
              
              {pendingRequests > 0 && (
                <div className="activity-item">
                  <div className="activity-icon warning">
                    <FaExclamationTriangle />
                  </div>
                  <div className="activity-text">
                    <strong>Pending Requests</strong>
                    <p>{pendingRequests} requests need your attention</p>
                  </div>
                </div>
              )}
              
              {pendingPayments > 0 && (
                <div className="activity-item">
                  <div className="activity-icon info">
                    <FaCreditCard />
                  </div>
                  <div className="activity-text">
                    <strong>Payment Review</strong>
                    <p>{pendingPayments} payments awaiting verification</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="widget">
            <div className="widget-header">
              <h3>Quick Stats</h3>
            </div>
            <div className="widget-content">
              <div className="quick-stat">
                <span className="stat-label">Today's Date</span>
                <span className="stat-value">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
              
              <div className="quick-stat">
                <span className="stat-label">System Status</span>
                <span className="stat-value status-online">
                  <div className="status-dot"></div>
                  Online
                </span>
              </div>
           </div>
         </div>
          {userPermissions.includes('students') && (
            <Link to="/student-profiles" className="hex-nav-item" style={{'--position': '2'}}>
              <div className="hex-content">
                <div className="hex-icon">
                  <FaUserGraduate size={20} />
                </div>
                <span className="hex-label">Students</span>
                <div className="hex-count">{students.length}</div>
              </div>
            </Link>
          )}
          
          <Link to="/notifications" className="hex-nav-item" style={{'--position': '3'}}>
            <div className="hex-content">
              <div className="hex-icon">
                <FaBell size={20} />
              </div>
              <span className="hex-label">Alerts</span>
              <div className="hex-count">{unreadCount}</div>
              {unreadCount > 0 && <div className="urgent-indicator"></div>}
            </div>
          </Link>
        </div>
      </div>

      {/* Holographic Data Panels */}
      <div className="data-panels">
        <div className="panel-grid">
          {userPermissions.includes('students') && (
            <div className="data-panel students-panel">
              <div className="panel-header">
                <div className="panel-icon">
                  <FaUserGraduate size={24} />
                </div>
                <h3>Student Registry</h3>
              </div>
              <div className="panel-body">
                <div className="metric-display">
                  <div className="metric-number">{students.length}</div>
                  <div className="metric-label">Total Enrolled</div>
                </div>
                <div className="hologram-chart">
                  <div className="chart-bars">
                    {[85, 92, 78, 95, 88].map((height, i) => (
                      <div key={i} className="chart-bar" style={{height: `${height}%`, animationDelay: `${i * 0.1}s`}}></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {userPermissions.includes('requests') && (
            <div className="data-panel requests-panel">
              <div className="panel-header">
                <div className="panel-icon">
                  <FaTasks size={24} />
                </div>
                <h3>Request Queue</h3>
              </div>
              <div className="panel-body">
                <div className="metric-display">
                  <div className="metric-number">{requests.length}</div>
                  <div className="metric-label">Total Requests</div>
                </div>
                <div className="status-rings">
                  <div className="ring-container">
                    <div className="status-ring" style={{'--progress': `${((requests.length - pendingRequests) / requests.length * 100) || 0}%`}}>
                      <div className="ring-center">
                        <span>{pendingRequests}</span>
                        <small>Pending</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {userPermissions.includes('payments') && (
            <div className="data-panel payments-panel">
              <div className="panel-header">
                <div className="panel-icon">
                  <FaFileInvoiceDollar size={24} />
                </div>
                <h3>Payment Processing</h3>
              </div>
              <div className="panel-body">
                <div className="metric-display">
                  <div className="metric-number">{pendingPayments}</div>
                  <div className="metric-label">Pending Review</div>
                </div>
                <div className="wave-animation">
                  <div className="wave wave1"></div>
                  <div className="wave wave2"></div>
                  <div className="wave wave3"></div>
                </div>
              </div>
            </div>
          )}
          
          <div className="data-panel notifications-panel">
            <div className="panel-header">
              <div className="panel-icon">
                <FaBell size={24} />
              </div>
              <h3>System Alerts</h3>
            </div>
            <div className="panel-body">
              <div className="metric-display">
                <div className="metric-number">{unreadCount}</div>
                <div className="metric-label">Unread Notifications</div>
              </div>
              <div className="pulse-visualization">
                <div className="pulse-center"></div>
                <div className="pulse-ring pulse-ring-1"></div>
                <div className="pulse-ring pulse-ring-2"></div>
                <div className="pulse-ring pulse-ring-3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Status Terminal */}
      <div className="status-terminal">
        <div className="terminal-header">
          <div className="terminal-controls">
            <div className="control-dot red"></div>
            <div className="control-dot yellow"></div>
            <div className="control-dot green"></div>
          </div>
          <span className="terminal-title">SYSTEM STATUS</span>
        </div>
        <div className="terminal-body">
          <div className="terminal-line">
            <span className="prompt">$</span>
            <span className="command">system.status --check</span>
          </div>
          <div className="terminal-line success">
            <span className="status-icon">✓</span>
            <span>All services operational</span>
          </div>
          {pendingRequests > 0 && (
            <div className="terminal-line warning">
              <span className="status-icon">⚠</span>
              <span>{pendingRequests} requests require attention</span>
            </div>
          )}
          {pendingPayments > 0 && (
            <div className="terminal-line info">
              <span className="status-icon">ℹ</span>
              <span>{pendingPayments} payments pending verification</span>
            </div>
          )}
          <div className="terminal-line">
            <span className="prompt">$</span>
            <span className="cursor">_</span>
          </div>
        </div>
      </div>

      <ToastContainer position="bottom-end" className="p-3">
        <Toast
          bg="dark"
          onClose={dismissLatest}
          show={Boolean(latestNotification)}
          delay={5000}
          autohide
        >
          <Toast.Header closeButton>
            <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center me-2" style={{ width: 28, height: 28 }}>
              <FaBell size={14} />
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
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div className="small text-white-50 mb-1">{formatDate(latestNotification?.createdAt)}</div>
                <div>{latestNotification?.message}</div>
              </div>
              {latestNotification?.type && (
                <Badge bg="info" className="text-dark text-capitalize">
                  {formatType(latestNotification.type)}
                </Badge>
              )}
            </div>
            {latestNotification?.link && (
              <Link
                to={latestNotification.link}
                className="text-white text-decoration-underline d-block mt-2"
                onClick={dismissLatest}
              >
                Open
              </Link>
            )}
          </Toast.Body>
        </Toast>
      </ToastContainer>

      {/* Custom Styles */}
      <style jsx>{`
        .sidebar-dashboard {
          display: flex;
          min-height: 100vh;
          background: #f8f9fa;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        
        /* Sidebar Styles */
        .sidebar {
          width: 280px;
          background: #2c3e50;
          color: white;
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
          overflow-y: auto;
          box-shadow: 2px 0 10px rgba(0,0,0,0.1);
        }
        
        .sidebar-header {
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        
        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.25rem;
          font-weight: 600;
        }
        
        .user-profile {
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .user-avatar {
          width: 50px;
          height: 50px;
          background: #3498db;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .user-info h4 {
          margin: 0;
          font-size: 1rem;
          font-weight: 600;
        }
        
        .user-info p {
          margin: 0;
          font-size: 0.875rem;
          opacity: 0.8;
        }
        
        .sidebar-nav {
          flex: 1;
          padding: 1rem 0;
        }
        
        .nav-section {
          margin-bottom: 2rem;
        }
        
        .nav-section h5 {
          padding: 0 1.5rem;
          margin: 0 0 0.75rem 0;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          opacity: 0.6;
          font-weight: 600;
        }
        
        .nav-section ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        
        .nav-section li {
          margin-bottom: 0.25rem;
        }
        
        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1.5rem;
          color: rgba(255,255,255,0.8);
          text-decoration: none;
          transition: all 0.2s ease;
          position: relative;
        }
        
        .nav-link:hover {
          background: rgba(255,255,255,0.1);
          color: white;
        }
        
        .nav-link.active {
          background: #3498db;
          color: white;
        }
        
        .nav-badge {
          margin-left: auto;
          font-size: 0.75rem;
        }
        
        /* Main Content Styles */
        .main-content {
          flex: 1;
          margin-left: 280px;
          padding: 2rem;
          background: #f8f9fa;
        }
        
        .content-header {
          margin-bottom: 2rem;
        }
        
        .content-header h1 {
          font-size: 2rem;
          font-weight: 600;
          color: #2c3e50;
          margin: 0 0 0.5rem 0;
        }
        
        .content-header p {
          color: #6c757d;
          margin: 0;
          font-size: 1.1rem;
        }
        
        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        
        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        
        .stat-card.urgent {
          border-left: 4px solid #e74c3c;
        }
        
        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        
        .stat-icon.students { background: linear-gradient(135deg, #3498db, #2980b9); }
        .stat-icon.requests { background: linear-gradient(135deg, #9b59b6, #8e44ad); }
        .stat-icon.pending { background: linear-gradient(135deg, #e74c3c, #c0392b); }
        .stat-icon.payments { background: linear-gradient(135deg, #27ae60, #229954); }
        .stat-icon.notifications { background: linear-gradient(135deg, #f39c12, #e67e22); }
        
        .stat-content h3 {
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
          color: #2c3e50;
        }
        
        .stat-content p {
          margin: 0;
          color: #6c757d;
          font-size: 0.9rem;
        }
        
        /* Dashboard Widgets */
        .dashboard-widgets {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 1.5rem;
        }
        
        .widget {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        
        .widget-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e9ecef;
          background: #f8f9fa;
        }
        
        .widget-header h3 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #2c3e50;
        }
        
        .widget-content {
          padding: 1.5rem;
        }
        
        .activity-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 0;
          border-bottom: 1px solid #f1f3f4;
        }
        
        .activity-item:last-child {
          border-bottom: none;
        }
        
        .activity-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
        
        .activity-icon.success { background: #27ae60; }
        .activity-icon.warning { background: #f39c12; }
        .activity-icon.info { background: #3498db; }
        
        .activity-text strong {
          display: block;
          color: #2c3e50;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }
        
        .activity-text p {
          margin: 0;
          color: #6c757d;
          font-size: 0.9rem;
        }
        
        .quick-stat {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid #f1f3f4;
        }
        
        .quick-stat:last-child {
          border-bottom: none;
        }
        
        .stat-label {
          color: #6c757d;
          font-size: 0.9rem;
        }
        
        .stat-value {
          font-weight: 600;
          color: #2c3e50;
        }
        
        .status-online {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #27ae60;
        }
        
        .status-dot {
          width: 8px;
          height: 8px;
          background: #27ae60;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        /* Responsive Design */
        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            position: relative;
            height: auto;
          }
          
          .main-content {
            margin-left: 0;
            padding: 1rem;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .dashboard-widgets {
            grid-template-columns: 1fr;
          }
        }
        
        /* Animated Particles */
        .particles-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        
        .particle {
          position: absolute;
          width: var(--size);
          height: var(--size);
          background: #00ffff;
          border-radius: 50%;
          animation: float var(--duration) ease-in-out infinite var(--delay);
          box-shadow: 0 0 10px #00ffff;
        }
        
        @keyframes float {
          0%, 100% { 
            transform: translateY(100vh) translateX(0px) scale(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
            transform: translateY(90vh) translateX(10px) scale(1);
          }
          90% {
            opacity: 1;
            transform: translateY(10vh) translateX(-10px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(0vh) translateX(0px) scale(0);
          }
        }
        
        .particle:nth-child(odd) {
          left: 20%;
          animation-direction: reverse;
        }
        
        .particle:nth-child(even) {
          right: 20%;
        }
        
        /* 3D Holographic Header */
        .holo-header {
          position: absolute;
          top: 2rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
        }
        
        .holo-content {
          display: flex;
          align-items: center;
          gap: 2rem;
          background: rgba(0, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(0, 255, 255, 0.3);
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 
            0 0 50px rgba(0, 255, 255, 0.2),
            inset 0 0 50px rgba(0, 255, 255, 0.05);
        }
        
        .user-avatar-3d {
          position: relative;
          width: 100px;
          height: 100px;
        }
        
        .avatar-ring {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: 2px solid #00ffff;
          border-radius: 50%;
          animation: rotate3d 10s linear infinite;
        }
        
        .avatar-core {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 70px;
          height: 70px;
          background: linear-gradient(45deg, #00ffff, #ff00ff);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 0 30px rgba(0, 255, 255, 0.5);
        }
        
        .avatar-glow {
          position: absolute;
          top: -10px;
          left: -10px;
          width: 120px;
          height: 120px;
          background: radial-gradient(circle, rgba(0, 255, 255, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          animation: pulse3d 3s ease-in-out infinite;
        }
        
        @keyframes rotate3d {
          0% { transform: rotateY(0deg) rotateX(0deg); }
          25% { transform: rotateY(90deg) rotateX(15deg); }
          50% { transform: rotateY(180deg) rotateX(0deg); }
          75% { transform: rotateY(270deg) rotateX(-15deg); }
          100% { transform: rotateY(360deg) rotateX(0deg); }
        }
        
        @keyframes pulse3d {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.2); opacity: 0.3; }
        }
        
        .user-details {
          color: #00ffff;
        }
        
        .glitch-text {
          font-size: 2.5rem;
          font-weight: bold;
          position: relative;
          color: #00ffff;
          text-shadow: 0 0 10px #00ffff;
          animation: glitch 2s infinite;
        }
        
        .glitch-text::before,
        .glitch-text::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
        
        .glitch-text::before {
          animation: glitch-1 0.5s infinite;
          color: #ff00ff;
          z-index: -1;
        }
        
        .glitch-text::after {
          animation: glitch-2 0.5s infinite;
          color: #ffff00;
          z-index: -2;
        }
        
        @keyframes glitch {
          0%, 100% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
        }
        
        @keyframes glitch-1 {
          0%, 100% { transform: translate(0); }
          10% { transform: translate(-2px, -2px); }
          20% { transform: translate(2px, 2px); }
        }
        
        @keyframes glitch-2 {
          0%, 100% { transform: translate(0); }
          30% { transform: translate(2px, -2px); }
          60% { transform: translate(-2px, 2px); }
        }
        
        .role-badge {
          background: linear-gradient(45deg, #ff00ff, #00ffff);
          padding: 0.5rem 1rem;
          border-radius: 20px;
          margin: 1rem 0;
          text-align: center;
          font-weight: bold;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }
        
        .pulse-dot {
          width: 10px;
          height: 10px;
          background: #00ff00;
          border-radius: 50%;
          animation: pulse 2s infinite;
          box-shadow: 0 0 10px #00ff00;
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
        }
        
        /* Interactive Navigation Hexagon */
        .nav-hexagon {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 50;
        }
        
        .hexagon-container {
          position: relative;
          width: 300px;
          height: 300px;
        }
        
        .hex-nav-item {
          position: absolute;
          width: 100px;
          height: 100px;
          background: rgba(0, 255, 255, 0.1);
          backdrop-filter: blur(15px);
          border: 2px solid rgba(0, 255, 255, 0.3);
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          color: #00ffff;
          transition: all 0.3s ease;
          animation: hexFloat 4s ease-in-out infinite;
        }
        
        .hex-nav-item:nth-child(1) { 
          top: 0; 
          left: 50%; 
          transform: translateX(-50%);
          animation-delay: 0s;
        }
        .hex-nav-item:nth-child(2) { 
          top: 25%; 
          right: 0;
          animation-delay: 0.5s;
        }
        .hex-nav-item:nth-child(3) { 
          bottom: 25%; 
          right: 0;
          animation-delay: 1s;
        }
        .hex-nav-item:nth-child(4) { 
          bottom: 0; 
          left: 50%; 
          transform: translateX(-50%);
          animation-delay: 1.5s;
        }
        
        @keyframes hexFloat {
          0%, 100% { transform: translateX(-50%) translateY(0px) scale(1); }
          50% { transform: translateX(-50%) translateY(-10px) scale(1.05); }
        }
        
        .hex-nav-item:hover {
          background: rgba(0, 255, 255, 0.2);
          border-color: rgba(0, 255, 255, 0.8);
          box-shadow: 0 0 30px rgba(0, 255, 255, 0.5);
          transform: translateX(-50%) scale(1.1);
        }
        
        .hex-content {
          text-align: center;
          position: relative;
        }
        
        .hex-icon {
          margin-bottom: 0.5rem;
        }
        
        .hex-label {
          display: block;
          font-size: 0.8rem;
          font-weight: bold;
          margin-bottom: 0.25rem;
        }
        
        .hex-count {
          font-size: 1.2rem;
          font-weight: bold;
          color: #ffff00;
        }
        
        .urgent-indicator {
          position: absolute;
          top: -5px;
          right: -5px;
          width: 15px;
          height: 15px;
          background: #ff0000;
          border-radius: 50%;
          animation: urgentBlink 1s infinite;
          box-shadow: 0 0 10px #ff0000;
        }
        
        @keyframes urgentBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        
        /* Holographic Data Panels */
        .data-panels {
          position: absolute;
          top: 200px;
          left: 2rem;
          right: 2rem;
          bottom: 150px;
        }
        
        .panel-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          height: 100%;
        }
        
        .data-panel {
          background: rgba(0, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(0, 255, 255, 0.3);
          border-radius: 15px;
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
          animation: panelGlow 3s ease-in-out infinite;
        }
        
        @keyframes panelGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(0, 255, 255, 0.1); }
          50% { box-shadow: 0 0 40px rgba(0, 255, 255, 0.2); }
        }
        
        .panel-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          color: #00ffff;
        }
        
        .panel-icon {
          padding: 0.5rem;
          background: rgba(0, 255, 255, 0.2);
          border-radius: 10px;
        }
        
        .panel-header h3 {
          margin: 0;
          font-size: 1.2rem;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .metric-display {
          text-align: center;
          margin-bottom: 2rem;
        }
        
        .metric-number {
          font-size: 3rem;
          font-weight: bold;
          color: #ffff00;
          text-shadow: 0 0 20px #ffff00;
          animation: numberPulse 2s ease-in-out infinite;
        }
        
        @keyframes numberPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        
        .metric-label {
          color: #00ffff;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-top: 0.5rem;
        }
        
        /* Hologram Chart */
        .hologram-chart {
          height: 100px;
          position: relative;
        }
        
        .chart-bars {
          display: flex;
          align-items: end;
          justify-content: space-around;
          height: 100%;
          gap: 0.5rem;
        }
        
        .chart-bar {
          width: 20px;
          background: linear-gradient(to top, #00ffff, #ff00ff);
          border-radius: 2px;
          animation: barGrow 2s ease-out;
          box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
        }
        
        @keyframes barGrow {
          from { height: 0%; }
          to { height: var(--height, 50%); }
        }
        
        /* Status Rings */
        .status-rings {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 120px;
        }
        
        .ring-container {
          position: relative;
          width: 100px;
          height: 100px;
        }
        
        .status-ring {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: conic-gradient(
            #00ffff 0deg,
            #00ffff var(--progress, 0%),
            rgba(0, 255, 255, 0.2) var(--progress, 0%),
            rgba(0, 255, 255, 0.2) 360deg
          );
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          animation: ringRotate 3s linear infinite;
        }
        
        @keyframes ringRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .ring-center {
          width: 70px;
          height: 70px;
          background: rgba(0, 0, 0, 0.8);
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #ffff00;
          font-weight: bold;
        }
        
        .ring-center span {
          font-size: 1.5rem;
        }
        
        .ring-center small {
          font-size: 0.7rem;
          color: #00ffff;
        }
        
        /* Wave Animation */
        .wave-animation {
          position: relative;
          height: 100px;
          overflow: hidden;
        }
        
        .wave {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(to top, rgba(0, 255, 255, 0.3), transparent);
          border-radius: 50%;
          animation: wave 3s ease-in-out infinite;
        }
        
        .wave1 { animation-delay: 0s; }
        .wave2 { animation-delay: 1s; opacity: 0.7; }
        .wave3 { animation-delay: 2s; opacity: 0.4; }
        
        @keyframes wave {
          0%, 100% { transform: scale(1) translateY(0px); }
          50% { transform: scale(1.2) translateY(-20px); }
        }
        
        /* Pulse Visualization */
        .pulse-visualization {
          position: relative;
          height: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .pulse-center {
          width: 20px;
          height: 20px;
          background: #00ffff;
          border-radius: 50%;
          box-shadow: 0 0 20px #00ffff;
        }
        
        .pulse-ring {
          position: absolute;
          border: 2px solid rgba(0, 255, 255, 0.3);
          border-radius: 50%;
          animation: pulseRing 2s ease-out infinite;
        }
        
        .pulse-ring-1 { 
          width: 40px; 
          height: 40px; 
          animation-delay: 0s; 
        }
        .pulse-ring-2 { 
          width: 60px; 
          height: 60px; 
          animation-delay: 0.5s; 
        }
        .pulse-ring-3 { 
          width: 80px; 
          height: 80px; 
          animation-delay: 1s; 
        }
        
        @keyframes pulseRing {
          0% {
            transform: scale(0.5);
            opacity: 1;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        
        /* System Status Terminal */
        .status-terminal {
          position: absolute;
          bottom: 2rem;
          left: 2rem;
          width: 400px;
          background: rgba(0, 0, 0, 0.9);
          border: 1px solid #00ffff;
          border-radius: 10px;
          font-family: 'Courier New', monospace;
          box-shadow: 0 0 30px rgba(0, 255, 255, 0.3);
        }
        
        .terminal-header {
          background: rgba(0, 255, 255, 0.1);
          padding: 0.5rem 1rem;
          border-bottom: 1px solid #00ffff;
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .terminal-controls {
          display: flex;
          gap: 0.5rem;
        }
        
        .control-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }
        
        .control-dot.red { background: #ff0000; }
        .control-dot.yellow { background: #ffff00; }
        .control-dot.green { background: #00ff00; }
        
        .terminal-title {
          color: #00ffff;
          font-weight: bold;
          font-size: 0.9rem;
        }
        
        .terminal-body {
          padding: 1rem;
          color: #00ffff;
          font-size: 0.9rem;
          line-height: 1.5;
        }
        
        .terminal-line {
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .prompt {
          color: #ffff00;
          font-weight: bold;
        }
        
        .command {
          color: #ffffff;
        }
        
        .status-icon {
          font-weight: bold;
        }
        
        .terminal-line.success .status-icon {
          color: #00ff00;
        }
        
        .terminal-line.warning .status-icon {
          color: #ffff00;
        }
        
        .terminal-line.info .status-icon {
          color: #00ffff;
        }
        
        .cursor {
          animation: blink 1s infinite;
          color: #00ffff;
        }
        
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
        
        /* Responsive Design */
        @media (max-width: 768px) {
          .futuristic-dashboard {
            padding: 1rem;
          }
          
          .holo-content {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }
          
          .glitch-text {
            font-size: 1.8rem;
          }
          
          .hexagon-container {
            width: 200px;
            height: 200px;
          }
          
          .hex-nav-item {
            width: 70px;
            height: 70px;
          }
          
          .data-panels {
            position: relative;
            top: auto;
            left: auto;
            right: auto;
            bottom: auto;
            margin-top: 2rem;
          }
          
          .panel-grid {
            grid-template-columns: 1fr;
          }
          
          .status-terminal {
            position: relative;
            bottom: auto;
            left: auto;
            width: 100%;
            margin-top: 2rem;
          }
        }
      `}</style>
    </div>
  );
}
