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
    superadmin: 'Super Administrator',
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
    superadmin: ['requests', 'payments', 'students', 'departments', 'notifications', 'system', 'assignments', 'users'], // Full access + work sharing
    admin: ['requests', 'payments', 'students', 'departments', 'notifications', 'system'],
    registrar: ['requests', 'students', 'notifications'], // Academic records only
    finance_officer: ['payments', 'notifications'], // Payments only
    department_head: ['requests', 'notifications', 'departments'], // Department requests + department management
    student_affairs: ['requests', 'notifications', 'students'], // Student services + student management
    it_support: ['notifications', 'system'], // IT notifications + system access
    librarian: ['notifications'], // Library notifications only
    security: ['notifications'], // Security notifications only
    maintenance: ['notifications'], // Maintenance notifications only
    hr_staff: ['notifications', 'students'] // HR notifications + student records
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
          {/* Role-Specific Work Sections */}
          {user?.role === 'superadmin' && (
            <div className="widget">
              <div className="widget-header">
                <h3>SuperAdmin Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Work Distribution & Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Distribute incoming requests to appropriate staff</span>
                      <Badge bg="primary">{pendingRequests} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Monitor all system operations and staff performance</span>
                      <Badge bg="success">Active</Badge>
                    </div>
                    <div className="work-item">
                      <span>Manage user accounts and role assignments</span>
                      <Badge bg="info">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Process high-priority or escalated requests</span>
                      <Badge bg="warning">Ready</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'admin' && (
            <div className="widget">
              <div className="widget-header">
                <h3>Admin Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>System Administration Tasks</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Process and approve general requests</span>
                      <Badge bg="primary">{pendingRequests} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Manage system settings and configurations</span>
                      <Badge bg="success">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Oversee payment processing and verification</span>
                      <Badge bg="info">{pendingPayments} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Monitor student records and profiles</span>
                      <Badge bg="secondary">Active</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'registrar' && (
            <div className="widget">
              <div className="widget-header">
                <h3>Registrar Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Academic Records Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Process transcript and certificate requests</span>
                      <Badge bg="primary">{requests.filter(r => r.RequestType?.name?.toLowerCase().includes('transcript') || r.RequestType?.name?.toLowerCase().includes('certificate')).length} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Verify and update student academic records</span>
                      <Badge bg="info">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle enrollment and graduation documentation</span>
                      <Badge bg="success">Ready</Badge>
                    </div>
                    <div className="work-item">
                      <span>Manage student profile completeness</span>
                      <Badge bg="warning">{students.filter(s => !s.StudentProfile?.department_id).length} incomplete</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'finance_officer' && (
            <div className="widget">
              <div className="widget-header">
                <h3>Finance Officer Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Payment & Fee Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Verify and approve payment submissions</span>
                      <Badge bg="primary">{requests.filter(r => r.payment_required && r.payment_status === 'pending').length} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Process payment verifications for pickup</span>
                      <Badge bg="warning">{requests.filter(r => r.payment_status === 'paid').length} to verify</Badge>
                    </div>
                    <div className="work-item">
                      <span>Set fees for various request types</span>
                      <Badge bg="info">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Generate financial reports and statements</span>
                      <Badge bg="success">Ready</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle payment-related inquiries</span>
                      <Badge bg="secondary">Active</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'department_head' && (
            <div className="widget">
              <div className="widget-header">
                <h3>Department Head Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Department Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Approve department-specific requests</span>
                      <Badge bg="primary">{requests.filter(r => r.department_id).length} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Manage department settings and policies</span>
                      <Badge bg="info">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Oversee student academic progress</span>
                      <Badge bg="success">Active</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle departmental administrative tasks</span>
                      <Badge bg="secondary">Ready</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'student_affairs' && (
            <div className="widget">
              <div className="widget-header">
                <h3>Student Affairs Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Student Services Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Process student service requests</span>
                      <Badge bg="primary">{requests.filter(r => r.RequestType?.name?.toLowerCase().includes('service') || r.RequestType?.name?.toLowerCase().includes('support')).length} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Manage student profiles and records</span>
                      <Badge bg="info">{students.length} total</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle student welfare and support issues</span>
                      <Badge bg="success">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Coordinate student activities and services</span>
                      <Badge bg="secondary">Active</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'it_support' && (
            <div className="widget">
              <div className="widget-header">
                <h3>IT Support Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Technical Support & System Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Monitor system performance and uptime</span>
                      <Badge bg="success">Online</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle technical support requests</span>
                      <Badge bg="info">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Manage system configurations and updates</span>
                      <Badge bg="primary">Ready</Badge>
                    </div>
                    <div className="work-item">
                      <span>Respond to system alerts and notifications</span>
                      <Badge bg="warning">{unreadCount} alerts</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user?.role === 'hr_staff' && (
            <div className="widget">
              <div className="widget-header">
                <h3>HR Staff Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Human Resources Management</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Manage student employment records</span>
                      <Badge bg="info">{students.length} records</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle HR-related notifications</span>
                      <Badge bg="primary">{unreadCount} pending</Badge>
                    </div>
                    <div className="work-item">
                      <span>Process employment verification requests</span>
                      <Badge bg="success">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Maintain staff and student databases</span>
                      <Badge bg="secondary">Active</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {['librarian', 'security', 'maintenance'].includes(user?.role) && (
            <div className="widget">
              <div className="widget-header">
                <h3>{getRoleName(user?.role)} Work Center</h3>
              </div>
              <div className="widget-content">
                <div className="work-section">
                  <h4>Department Notifications & Tasks</h4>
                  <div className="work-items">
                    <div className="work-item">
                      <span>Monitor department-specific notifications</span>
                      <Badge bg="primary">{unreadCount} unread</Badge>
                    </div>
                    <div className="work-item">
                      <span>Handle {user?.role === 'librarian' ? 'library' : user?.role === 'security' ? 'security' : 'maintenance'} related tasks</span>
                      <Badge bg="info">Available</Badge>
                    </div>
                    <div className="work-item">
                      <span>Respond to service requests in your domain</span>
                      <Badge bg="success">Ready</Badge>
                    </div>
                    <div className="work-item">
                      <span>Coordinate with other departments as needed</span>
                      <Badge bg="secondary">Active</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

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
              
              {pendingRequests > 0 && userPermissions.includes('requests') && (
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
              
              {pendingPayments > 0 && userPermissions.includes('payments') && (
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
          min-height: 100vh;
          position: relative;
          z-index: 1;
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
        
        /* Work Section Styles */
        .work-section {
          margin-bottom: 1rem;
        }
        
        .work-section h4 {
          color: #2c3e50;
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #e9ecef;
        }
        
        .work-items {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        
        .work-item {
          display: flex;
          justify-content: between;
          align-items: center;
          padding: 0.75rem;
          background: #f8f9fa;
          border-radius: 8px;
          border-left: 4px solid #3498db;
          transition: all 0.2s ease;
        }
        
        .work-item:hover {
          background: #e9ecef;
          transform: translateX(2px);
        }
        
        .work-item span {
          flex: 1;
          color: #2c3e50;
          font-size: 0.9rem;
          font-weight: 500;
        }
        
        .work-item .badge {
          margin-left: 1rem;
          font-size: 0.75rem;
        }
        
        /* Role-specific work item colors */
        .widget:has(.work-section) .work-item {
          border-left-color: #3498db;
        }
        
        /* SuperAdmin - Blue */
        .widget:has(h3:contains("SuperAdmin")) .work-item {
          border-left-color: #2980b9;
        }
        
        /* Admin - Green */
        .widget:has(h3:contains("Admin Work")) .work-item {
          border-left-color: #27ae60;
        }
        
        /* Registrar - Purple */
        .widget:has(h3:contains("Registrar")) .work-item {
          border-left-color: #9b59b6;
        }
        
        /* Finance - Orange */
        .widget:has(h3:contains("Finance")) .work-item {
          border-left-color: #f39c12;
        }
        
        /* Department Head - Red */
        .widget:has(h3:contains("Department")) .work-item {
          border-left-color: #e74c3c;
        }
        
        /* Student Affairs - Teal */
        .widget:has(h3:contains("Student Affairs")) .work-item {
          border-left-color: #1abc9c;
        }
        
        /* IT Support - Dark Blue */
        .widget:has(h3:contains("IT Support")) .work-item {
          border-left-color: #34495e;
        }
        
        /* HR Staff - Pink */
        .widget:has(h3:contains("HR Staff")) .work-item {
          border-left-color: #e91e63;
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
          
          .panel-grid {
            grid-template-columns: 1fr;
          }
        }
        

        

        

        
        /* Holographic Data Panels */
        .data-panels {
          position: relative;
          margin-top: 2rem;
          margin-bottom: 2rem;
        }
        
        .panel-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          height: 100%;
        }
        
        .data-panel {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 2px solid #3498db;
          border-radius: 15px;
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(52, 152, 219, 0.2);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .data-panel:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 40px rgba(52, 152, 219, 0.3);
        }
        
        .data-panel.students-panel {
          border-color: #3498db;
          box-shadow: 0 8px 32px rgba(52, 152, 219, 0.2);
        }
        
        .data-panel.requests-panel {
          border-color: #9b59b6;
          box-shadow: 0 8px 32px rgba(155, 89, 182, 0.2);
        }
        
        .data-panel.payments-panel {
          border-color: #27ae60;
          box-shadow: 0 8px 32px rgba(39, 174, 96, 0.2);
        }
        
        .data-panel.notifications-panel {
          border-color: #f39c12;
          box-shadow: 0 8px 32px rgba(243, 156, 18, 0.2);
        }
        

        
        .panel-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          color: #2c3e50;
        }
        
        .panel-icon {
          padding: 0.5rem;
          background: #3498db;
          border-radius: 10px;
          color: white;
        }
        
        .panel-header h3 {
          margin: 0;
          font-size: 1.2rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #2c3e50;
          font-weight: 600;
        }
        
        .metric-display {
          text-align: center;
          margin-bottom: 2rem;
        }
        
        .metric-number {
          font-size: 3rem;
          font-weight: bold;
          color: #e74c3c;
          text-shadow: 0 2px 4px rgba(231, 76, 60, 0.3);
          margin-bottom: 0.5rem;
        }
        
        .students-panel .metric-number {
          color: #3498db;
          text-shadow: 0 2px 4px rgba(52, 152, 219, 0.3);
        }
        
        .requests-panel .metric-number {
          color: #9b59b6;
          text-shadow: 0 2px 4px rgba(155, 89, 182, 0.3);
        }
        
        .payments-panel .metric-number {
          color: #27ae60;
          text-shadow: 0 2px 4px rgba(39, 174, 96, 0.3);
        }
        
        .notifications-panel .metric-number {
          color: #f39c12;
          text-shadow: 0 2px 4px rgba(243, 156, 18, 0.3);
        }
        
        .metric-label {
          color: #34495e;
          font-size: 1rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 600;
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
          background: linear-gradient(to top, #3498db, #2980b9);
          border-radius: 2px;
          animation: barGrow 2s ease-out;
          box-shadow: 0 2px 8px rgba(52, 152, 219, 0.3);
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
            #27ae60 0deg,
            #27ae60 var(--progress, 0%),
            rgba(39, 174, 96, 0.2) var(--progress, 0%),
            rgba(39, 174, 96, 0.2) 360deg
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
          background: rgba(255, 255, 255, 0.95);
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #e74c3c;
          font-weight: bold;
          border: 2px solid #27ae60;
        }
        
        .ring-center span {
          font-size: 1.5rem;
          color: #e74c3c;
        }
        
        .ring-center small {
          font-size: 0.7rem;
          color: #7f8c8d;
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
          background: linear-gradient(to top, rgba(52, 152, 219, 0.3), transparent);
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
          background: #f39c12;
          border-radius: 50%;
          box-shadow: 0 0 20px rgba(243, 156, 18, 0.5);
        }
        
        .pulse-ring {
          position: absolute;
          border: 2px solid rgba(243, 156, 18, 0.4);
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
        


      `}</style>
    </div>
  );
}
