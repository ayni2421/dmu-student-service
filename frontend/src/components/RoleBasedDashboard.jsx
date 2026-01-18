import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import { Card, Row, Col, Badge, Alert, Spinner, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaUserGraduate,
  FaUsersCog,
  FaBook,
  FaLaptop,
  FaCreditCard,
  FaUserFriends,
  FaTools,
  FaShieldAlt,
  FaClipboardList,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaUniversity,
  FaFileAlt,
  FaMoneyBillWave,
  FaGraduationCap
} from "react-icons/fa";

// DMU Service Hub - Essential role-specific dashboard configurations
const DASHBOARD_CONFIGS = {
  admin: {
    title: "System Administration Dashboard",
    icon: FaUsersCog,
    color: "primary",
    sections: [
      {
        title: "System Overview",
        cards: [
          { title: "Total Users", icon: FaUsersCog, value: "users", path: "/admin/users" },
          { title: "Active Requests", icon: FaClipboardList, value: "requests", path: "/all-requests" },
          { title: "Pending Payments", icon: FaCreditCard, value: "payments", path: "/admin/payments" },
          { title: "System Health", icon: FaCheckCircle, value: "health", path: "/admin/system" }
        ]
      },
      {
        title: "Management Tools",
        cards: [
          { title: "User Management", icon: FaUserFriends, path: "/admin/users" },
          { title: "Department Setup", icon: FaUniversity, path: "/departments" },
          { title: "Request Types", icon: FaFileAlt, path: "/admin/request-types" },
          { title: "System Reports", icon: FaClipboardList, path: "/admin/reports" }
        ]
      }
    ]
  },

  registrar: {
    title: "Academic Records Dashboard",
    icon: FaUniversity,
    color: "success",
    sections: [
      {
        title: "Academic Services",
        cards: [
          { title: "Transcript Requests", icon: FaFileAlt, value: "transcripts", path: "/registrar/transcripts" },
          { title: "Grade Reports", icon: FaClipboardList, value: "grades", path: "/registrar/grades" },
          { title: "Registration Queue", icon: FaUserGraduate, value: "registrations", path: "/registrar/registration" },
          { title: "Academic Appeals", icon: FaExclamationTriangle, value: "appeals", path: "/registrar/appeals" }
        ]
      }
    ]
  },

  it_support: {
    title: "IT Support Dashboard",
    icon: FaLaptop,
    color: "warning",
    sections: [
      {
        title: "Technical Support",
        cards: [
          { title: "Open Tickets", icon: FaClipboardList, value: "tickets", path: "/it/tickets" },
          { title: "Password Resets", icon: FaShieldAlt, value: "passwords", path: "/it/passwords" },
          { title: "System Access", icon: FaUserFriends, value: "access", path: "/it/access" },
          { title: "Equipment Issues", icon: FaTools, value: "equipment", path: "/it/equipment" }
        ]
      }
    ]
  },

  finance_officer: {
    title: "Finance & Payments Dashboard",
    icon: FaMoneyBillWave,
    color: "success",
    sections: [
      {
        title: "Payment Processing",
        cards: [
          { title: "Payment Approvals", icon: FaCreditCard, value: "approvals", path: "/finance/approvals" },
          { title: "Fee Collections", icon: FaMoneyBillWave, value: "collections", path: "/finance/collections" },
          { title: "Refund Requests", icon: FaClipboardList, value: "refunds", path: "/finance/refunds" },
          { title: "Outstanding Fees", icon: FaExclamationTriangle, value: "outstanding", path: "/finance/outstanding" }
        ]
      }
    ]
  },

  registrar: {
    title: "Academic Records Dashboard",
    icon: FaUniversity,
    color: "success",
    sections: [
      {
        title: "Academic Services",
        cards: [
          { title: "Transcript Requests", icon: FaFileAlt, value: "transcripts", path: "/registrar/transcripts" },
          { title: "Grade Reports", icon: FaClipboardList, value: "grades", path: "/registrar/grades" },
          { title: "Registration Queue", icon: FaUserGraduate, value: "registrations", path: "/registrar/registration" },
          { title: "Academic Appeals", icon: FaExclamationTriangle, value: "appeals", path: "/registrar/appeals" }
        ]
      }
    ]
  },

  department_head: {
    title: "Department Management Dashboard",
    icon: FaUniversity,
    color: "info",
    sections: [
      {
        title: "Department Overview",
        cards: [
          { title: "Department Requests", icon: FaClipboardList, value: "dept_requests", path: "/department/requests" },
          { title: "Faculty Staff", icon: FaUserFriends, value: "faculty", path: "/department/staff" },
          { title: "Course Approvals", icon: FaBook, value: "courses", path: "/department/courses" },
          { title: "Performance Reports", icon: FaClipboardList, value: "reports", path: "/department/reports" }
        ]
      }
    ]
  },

  it_staff: {
    title: "IT Support Dashboard",
    icon: FaLaptop,
    color: "warning",
    sections: [
      {
        title: "Technical Support",
        cards: [
          { title: "Open Tickets", icon: FaClipboardList, value: "tickets", path: "/it/tickets" },
          { title: "Password Resets", icon: FaShieldAlt, value: "passwords", path: "/it/passwords" },
          { title: "System Access", icon: FaUserFriends, value: "access", path: "/it/access" },
          { title: "Equipment Issues", icon: FaTools, value: "equipment", path: "/it/equipment" }
        ]
      }
    ]
  },

  librarian: {
    title: "Library Services Dashboard",
    icon: FaBook,
    color: "secondary",
    sections: [
      {
        title: "Library Management",
        cards: [
          { title: "Book Requests", icon: FaBook, value: "book_requests", path: "/library/requests" },
          { title: "Active Loans", icon: FaClipboardList, value: "loans", path: "/library/loans" },
          { title: "Overdue Returns", icon: FaClock, value: "overdue", path: "/library/overdue" },
          { title: "Resource Inventory", icon: FaFileAlt, value: "inventory", path: "/library/inventory" }
        ]
      }
    ]
  },

  finance_staff: {
    title: "Finance & Payments Dashboard",
    icon: FaMoneyBillWave,
    color: "success",
    sections: [
      {
        title: "Financial Operations",
        cards: [
          { title: "Payment Approvals", icon: FaCreditCard, value: "approvals", path: "/finance/approvals" },
          { title: "Fee Collections", icon: FaMoneyBillWave, value: "collections", path: "/finance/collections" },
          { title: "Refund Requests", icon: FaClipboardList, value: "refunds", path: "/finance/refunds" },
          { title: "Financial Reports", icon: FaFileAlt, value: "reports", path: "/finance/reports" }
        ]
      }
    ]
  },

  student_affairs: {
    title: "Student Services Dashboard",
    icon: FaUserFriends,
    color: "primary",
    sections: [
      {
        title: "Student Support",
        cards: [
          { title: "Counseling Requests", icon: FaUserFriends, value: "counseling", path: "/affairs/counseling" },
          { title: "Accommodation", icon: FaClipboardList, value: "housing", path: "/affairs/housing" },
          { title: "Disciplinary Cases", icon: FaExclamationTriangle, value: "disciplinary", path: "/affairs/disciplinary" },
          { title: "Student Clubs", icon: FaUserFriends, value: "clubs", path: "/affairs/clubs" }
        ]
      }
    ]
  },

  maintenance: {
    title: "Facilities Management Dashboard",
    icon: FaTools,
    color: "dark",
    sections: [
      {
        title: "Facilities Operations",
        cards: [
          { title: "Maintenance Requests", icon: FaTools, value: "maintenance", path: "/maintenance/requests" },
          { title: "Equipment Repairs", icon: FaClipboardList, value: "repairs", path: "/maintenance/repairs" },
          { title: "Facility Bookings", icon: FaCalendarAlt, value: "bookings", path: "/maintenance/bookings" },
          { title: "Safety Inspections", icon: FaShieldAlt, value: "inspections", path: "/maintenance/inspections" }
        ]
      }
    ]
  },

  security: {
    title: "Campus Security Dashboard",
    icon: FaShieldAlt,
    color: "danger",
    sections: [
      {
        title: "Security Operations",
        cards: [
          { title: "Security Reports", icon: FaClipboardList, value: "reports", path: "/security/reports" },
          { title: "Access Control", icon: FaShieldAlt, value: "access", path: "/security/access" },
          { title: "Incident Reports", icon: FaExclamationTriangle, value: "incidents", path: "/security/incidents" },
          { title: "Emergency Response", icon: FaClock, value: "emergency", path: "/security/emergency" }
        ]
      }
    ]
  },

  faculty_staff: {
    title: "Faculty Staff Dashboard",
    icon: FaUserGraduate,
    color: "info",
    sections: [
      {
        title: "Academic Activities",
        cards: [
          { title: "My Requests", icon: FaClipboardList, path: "/faculty/requests" },
          { title: "Course Materials", icon: FaBook, path: "/faculty/materials" },
          { title: "Research Support", icon: FaFileAlt, path: "/faculty/research" },
          { title: "Professional Development", icon: FaUserGraduate, path: "/faculty/development" }
        ]
      }
    ]
  },

  student: {
    title: "Student Dashboard",
    icon: FaUserGraduate,
    color: "success",
    sections: [
      {
        title: "My Services",
        cards: [
          { title: "Submit Request", icon: FaClipboardList, path: "/request" },
          { title: "My Requests", icon: FaClock, path: "/my-requests" },
          { title: "Academic Records", icon: FaFileAlt, path: "/academic-records" },
          { title: "Campus Guide", icon: FaUniversity, path: "/campus-guide" }
        ]
      }
    ]
  }
};

export default function RoleBasedDashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  const config = DASHBOARD_CONFIGS[user?.role] || DASHBOARD_CONFIGS.student;

  useEffect(() => {
    fetchDashboardStats();
  }, [user?.role]);

  const fetchDashboardStats = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Fetch role-specific statistics
      const response = await API.get(`/dashboard/stats`);
      setStats(response.data || {});
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderCardValue = (card) => {
    if (card.value && stats[card.value] !== undefined) {
      const value = stats[card.value];
      return (
        <div className="mt-2">
          <h3 className="mb-0 fw-bold">{value}</h3>
          {value > 0 && card.value.includes('pending') && (
            <Badge bg="warning" className="ms-2">Action Required</Badge>
          )}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex align-items-center mb-4">
        <config.icon size={32} className={`text-${config.color} me-3`} />
        <div>
          <h1 className="h3 mb-0">{config.title}</h1>
          <p className="text-muted mb-0">Welcome back, {user?.name}</p>
        </div>
      </div>

      {/* Role-specific sections */}
      {config.sections.map((section, sectionIndex) => (
        <div key={sectionIndex} className="mb-5">
          <h4 className="mb-3">{section.title}</h4>
          <Row xs={1} md={2} lg={4} className="g-4">
            {section.cards.map((card, cardIndex) => (
              <Col key={cardIndex}>
                <Card className="h-100 shadow-sm hover-lift">
                  <Card.Body className="text-center">
                    <card.icon size={48} className={`text-${config.color} mb-3`} />
                    <Card.Title className="h6">{card.title}</Card.Title>
                    {renderCardValue(card)}
                    <Link to={card.path} className="btn btn-outline-primary btn-sm mt-3">
                      Access
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      ))}

      {/* Quick Actions */}
      <Card className="shadow-sm">
        <Card.Header>
          <h5 className="mb-0">Quick Actions</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-2">
            {user?.role === 'student' && (
              <>
                <Col xs={6} md={3}>
                  <Button as={Link} to="/request" variant="primary" className="w-100">
                    <FaClipboardList className="me-2" />
                    New Request
                  </Button>
                </Col>
                <Col xs={6} md={3}>
                  <Button as={Link} to="/my-requests" variant="outline-primary" className="w-100">
                    <FaClock className="me-2" />
                    My Requests
                  </Button>
                </Col>
              </>
            )}

            {(user?.role === 'admin' || user?.role === 'registrar') && (
              <>
                <Col xs={6} md={3}>
                  <Button as={Link} to="/all-requests" variant="primary" className="w-100">
                    <FaClipboardList className="me-2" />
                    Manage Requests
                  </Button>
                </Col>
                <Col xs={6} md={3}>
                  <Button as={Link} to="/admin/payments" variant="outline-primary" className="w-100">
                    <FaCreditCard className="me-2" />
                    Payment Approvals
                  </Button>
                </Col>
              </>
            )}
          </Row>
        </Card.Body>
      </Card>

      <style jsx>{`
        .hover-lift:hover {
          transform: translateY(-2px);
          transition: transform 0.2s ease;
        }
      `}</style>
    </div>
  );
}
