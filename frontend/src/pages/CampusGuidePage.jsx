import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, Accordion } from "react-bootstrap";
import {
  FaCalendarAlt,
  FaCheck,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaArrowRight,
  FaInfoCircle,
  FaUniversity,
  FaBookOpen,
  FaHeartbeat,
  FaUtensils,
  FaWifi,
  FaFileAlt,
  FaLaptopCode,
  FaGlobe,
  FaExternalLinkAlt,
  FaGraduationCap,
  FaBuilding,
} from "react-icons/fa";
import API from "../services/api";
import "./CampusGuidePage.css";

import engineeringBuilding from "../assets/engineering-building.jpg";
import scienceComplex from "../assets/science-complex.jpg";
import centralLibrary from "../assets/central-library.jpg";
import registrarOffice from "../assets/registrar-office.jpg";
import financeOffice from "../assets/finance-office.jpg";
import studentAffairs from "../assets/student-affairs.jpg";
import mainCafeteria from "../assets/main-cafeteria.jpg";
import sportsComplex from "../assets/sports-complex.jpg";
import womensDorm from "../assets/womens-dormitory.jpg";

const buildingImages = {
  engineeringBuilding,
  scienceComplex,
  centralLibrary,
  registrarOffice,
  financeOffice,
  studentAffairs,
  mainCafeteria,
  sportsComplex,
  womensDorm,
};

export default function CampusGuidePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [buildings, setBuildings] = useState([]);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // Fetch campus guide data
        const campusInfoRes = await API.get("/campus-info");
        setData(campusInfoRes.data);

        // Fetch departments and buildings separately
        const [deptsRes, buildingsRes] = await Promise.all([
          API.get("/departments").catch(() => ({ data: [] })),
          API.get("/buildings").catch(() => ({ data: [] })),
        ]);

        setDepartments(deptsRes.data || []);
        setBuildings(buildingsRes.data || []);
      } catch (err) {
        console.error("Failed to load campus guide data:", err);
        setError("Unable to load campus information right now. Please try again shortly.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  if (loading) {
    return (
      <div className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading campus guide…</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!data) return null;

  return (
    <div className="campus-guide-page">
      {/* Hero Section */}
      <section className="campus-guide-hero text-white text-center py-5" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <Container style={{ position: 'relative', zIndex: 1 }}>
          <Badge bg="light" text="dark" className="mb-3 px-3 py-2">
            <FaUniversity className="me-2" />
            DMU E-Service Portal
          </Badge>
          <h1 className="display-4 fw-bold mb-3">{data.hero.title}</h1>
          <p className="lead mb-4" style={{ maxWidth: "600px", margin: "0 auto" }}>
            Your complete guide to campus life, facilities, and services
          </p>
          
          {/* Quick Stats */}
          <Row className="mt-4 g-3 justify-content-center">
            <Col xs={6} md={3}>
              <div className="stat-card p-3 rounded" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                <div className="display-6 fw-bold">{data.hero.stats.length}+</div>
                <small>Facilities</small>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="stat-card p-3 rounded" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                <div className="display-6 fw-bold">24/7</div>
                <small>Support</small>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="stat-card p-3 rounded" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                <div className="display-6 fw-bold">15K+</div>
                <small>Students</small>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="stat-card p-3 rounded" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}>
                <div className="display-6 fw-bold">{departments.length}</div>
                <small>Departments</small>
              </div>
            </Col>
          </Row>

          {/* Quick Navigation */}
          <div className="d-flex justify-content-center gap-2 flex-wrap mt-4">
            {data.hero.cta.slice(0, 4).map((cta) => (
              <Button
                key={cta.anchor}
                variant="light"
                size="sm"
                className="d-flex align-items-center gap-2"
                href={`#${cta.anchor}`}
                style={{ borderRadius: '20px' }}
              >
                {cta.label}
              </Button>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-4">
        <Card className="official-site-card shadow-sm">
          <Card.Body className="d-flex flex-column flex-lg-row justify-content-between align-items-start gap-4">
            <div>
              <h2 className="h5 d-flex align-items-center gap-2 mb-2">
                <FaGlobe className="text-primary" />
                Official DMU Website
              </h2>
              <p className="mb-1 fw-semibold text-uppercase text-muted">
                {data.officialSite.tagline}
              </p>
              <a
                href={data.officialSite.url}
                target="_blank"
                rel="noreferrer"
                className="text-decoration-none fw-semibold"
              >
                {data.officialSite.url} <FaExternalLinkAlt className="ms-1" />
              </a>
            </div>
            <div className="d-flex flex-column gap-2">
              {data.officialSite.contacts.map((item) => (
                <div key={item.value} className="d-flex align-items-center gap-2 text-muted">
                  <span className="fw-semibold text-dark">{item.label}:</span>
                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </Container>

      {/* Getting Started */}
      <Container className="py-5" id="checklist">
        <div className="text-center mb-4">
          <h2 className="fw-bold">Getting Started at DMU</h2>
          <p className="text-muted">Essential steps for new students</p>
        </div>
        <Row className="g-4">
          <Col md={6}>
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <h3 className="h5 fw-bold mb-3 d-flex align-items-center gap-2">
                  <FaCheck className="text-success" />
                  Student Checklist
                </h3>
                <Accordion flush>
                  {data.checklist.map((item, idx) => (
                    <Accordion.Item key={idx} eventKey={idx.toString()}>
                      <Accordion.Header>
                        <span className={`badge bg-${item.type === 'deadline' ? 'danger' : item.type === 'on-campus' ? 'success' : 'info'} me-2`}>
                          {item.type}
                        </span>
                        {item.item.split(':')[0]}
                      </Accordion.Header>
                      <Accordion.Body className="small text-muted">
                        {item.item}
                      </Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <h3 className="h5 d-flex align-items-center gap-2 mb-3">
                  <FaCalendarAlt className="text-primary" />
                  Orientation Week
                </h3>
                {data.orientationSchedule.map((day, idx) => (
                  <div key={idx} className={`mb-3 pb-3 ${idx < data.orientationSchedule.length - 1 ? 'border-bottom' : ''}`}>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Badge bg="primary">{day.day}</Badge>
                      <small className="text-muted">
                        <FaMapMarkerAlt className="me-1" />
                        {day.location}
                      </small>
                    </div>
                    <h4 className="h6 mb-1">{day.title}</h4>
                    <p className="mb-0 text-muted small">{day.description}</p>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Campus Buildings */}
      <section className="py-5 bg-light" id="campus-buildings">
        <Container>
          <div className="text-center mb-4">
            <FaBuilding className="text-primary mb-2" style={{ fontSize: '2.5rem' }} />
            <h2 className="fw-bold">Campus Buildings</h2>
            <p className="text-muted">Key facilities and services</p>
          </div>
          <Row className="g-3">
            {data?.campusBuildings?.map((building) => (
              <Col key={building.id} md={6} lg={4}>
                <Card className="h-100 shadow-sm border-0 hover-lift" style={{ transition: 'all 0.3s' }}>
                  {building.imageKey && buildingImages[building.imageKey] && (
                    <div style={{ height: "150px", overflow: "hidden" }}>
                      <Card.Img
                        src={buildingImages[building.imageKey]}
                        alt={building.name}
                        style={{ height: "100%", objectFit: "cover" }}
                      />
                    </div>
                  )}
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Card.Title className="h6 mb-0">{building.name}</Card.Title>
                      <Badge bg="secondary" className="small">{building.type}</Badge>
                    </div>
                    <Card.Text className="text-muted small mb-2">
                      {building.description.length > 80 ? building.description.substring(0, 80) + '...' : building.description}
                    </Card.Text>
                    <div className="small text-muted mb-2">
                      <div className="d-flex align-items-center gap-1 mb-1">
                        <FaMapMarkerAlt className="text-primary" style={{ fontSize: '0.8rem' }} />
                        <span>{building.location}</span>
                      </div>
                      <div className="d-flex align-items-center gap-1">
                        <FaClock className="text-primary" style={{ fontSize: '0.8rem' }} />
                        <span>{building.hours}</span>
                      </div>
                    </div>
                    <Accordion flush>
                      <Accordion.Item eventKey="0">
                        <Accordion.Header className="small">
                          View Details
                        </Accordion.Header>
                        <Accordion.Body className="small">
                          <strong>Facilities:</strong>
                          <ul className="mb-2 ps-3">
                            {building.facilities.slice(0, 3).map((facility, idx) => (
                              <li key={idx}>{facility}</li>
                            ))}
                            {building.facilities.length > 3 && <li className="text-muted">+{building.facilities.length - 3} more</li>}
                          </ul>
                          <strong>Services:</strong>
                          <ul className="mb-0 ps-3">
                            {building.services.slice(0, 3).map((service, idx) => (
                              <li key={idx}>{service}</li>
                            ))}
                            {building.services.length > 3 && <li className="text-muted">+{building.services.length - 3} more</li>}
                          </ul>
                        </Accordion.Body>
                      </Accordion.Item>
                    </Accordion>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="py-5" id="academics">
        <Container>
          <div className="text-center mb-5">
            <FaGraduationCap className="text-primary mb-3" style={{ fontSize: '2.5rem' }} />
            <h2 className="fw-bold">Academic Colleges & Programs</h2>
            <p className="text-muted">Explore our diverse colleges, programs, and departments</p>
          </div>

          {/* Academic Colleges */}
          <Row className="g-4 mb-5">
            {data.academicColleges.map((college) => (
              <Col key={college.name} md={6}>
                <Card className="h-100 shadow-sm border-0 hover-lift" style={{ transition: 'all 0.3s' }}>
                  <Card.Body>
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <FaUniversity className="text-primary fs-4" />
                      <div>
                        <Card.Title className="mb-0">{college.name}</Card.Title>
                        <small className="text-muted">{college.location}</small>
                      </div>
                    </div>
                    <h6 className="fw-semibold mb-2">Programs</h6>
                    <ul className="small text-muted ps-3 column-list">
                      {college.programs.map((program) => (
                        <li key={program}>{program}</li>
                      ))}
                    </ul>
                    <div className="small text-muted mt-3">
                      <div>
                        <FaPhone className="me-2 text-success" />
                        {college.contactPhone}
                      </div>
                      <div>
                        <FaEnvelope className="me-2 text-success" />
                        {college.contactEmail}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Individual Departments */}
          {departments.length > 0 && (
            <>
              <div className="text-center mb-4 mt-5">
                <h3 className="h4 fw-bold">Additional Departments</h3>
                <p className="text-muted small">Specialized programs and study areas</p>
              </div>
              <Row className="g-3">
                {departments.map((dept, idx) => (
                  <Col key={dept.id || idx} md={6} lg={4}>
                    <Card className="h-100 shadow-sm border-0 hover-lift" style={{ transition: 'all 0.3s' }}>
                      <Card.Body className="d-flex flex-column">
                        <div className="d-flex align-items-start gap-3 mb-2">
                          <div className="p-2 bg-primary bg-opacity-10 rounded">
                            <FaBookOpen className="text-primary" />
                          </div>
                          <div className="flex-grow-1">
                            <Card.Title className="h6 mb-1">{dept.name}</Card.Title>
                            {dept.yearsOfStudy && (
                              <Badge bg="primary" className="mb-2">
                                {dept.yearsOfStudy} Year{dept.yearsOfStudy > 1 ? 's' : ''}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {dept.description && (
                          <Card.Text className="text-muted small mt-auto">
                            {dept.description.length > 100 ? dept.description.substring(0, 100) + '...' : dept.description}
                          </Card.Text>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </Container>
      </section>

      <section className="py-5 bg-white" id="important-dates">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold d-flex justify-content-center gap-2 align-items-center" title="Key deadlines and milestones for the academic year 2025/26.">Academic Calendar Highlights</h2>
            <p className="text-muted" style={{display:'none'}}>Key deadlines and milestones for the academic year 2025/26.</p>
          </div>
          <Row className="g-4">
            <Col md={4}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <h3 className="h5 mb-3">Critical Deadlines</h3>
                  <ul className="timeline-list">
                    {data.importantDates.deadlines.map((item) => (
                      <li key={item.date}>
                        <strong>{item.date}</strong>
                        <p className="mb-0 text-muted">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <h3 className="h5 mb-3">Fall Semester</h3>
                  <ul className="timeline-list">
                    {data.importantDates.fall.map((item) => (
                      <li key={item.date}>
                        <strong>{item.date}</strong>
                        <p className="mb-0 text-muted">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <h3 className="h5 mb-3">Spring Semester</h3>
                  <ul className="timeline-list">
                    {data.importantDates.spring.map((item) => (
                      <li key={item.date}>
                        <strong>{item.date}</strong>
                        <p className="mb-0 text-muted">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="py-5 bg-light" id="preparation">
        <Container>
          <Row className="g-4">
            <Col md={6}>
              <Card className="shadow-sm h-100">
                <Card.Body>
                  <h3 className="h5 d-flex align-items-center gap-2 mb-3">
                    <FaBookOpen className="text-primary" />
                    Before Arrival
                  </h3>
                  <p className="text-muted">
                    Keep these pre-arrival tasks handy to avoid last-minute surprises.
                  </p>
                  <ul className="list-unstyled checklist-list">
                    {data.preparation.beforeArrival.map((item) => (
                      <li key={item} className="d-flex align-items-start gap-3 mb-3">
                        <span className="check-icon check-deadline">
                          <FaCheck />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm h-100">
                <Card.Body>
                  <h3 className="h5 d-flex align-items-center gap-2 mb-3">
                    <FaFileAlt className="text-primary" />
                    Essential Documents
                  </h3>
                  <p className="text-muted">
                    Documents you must have in-hand for registration and housing steps.
                  </p>
                  <ul className="list-unstyled checklist-list">
                    {data.preparation.essentialDocuments.map((item) => (
                      <li key={item} className="d-flex align-items-start gap-3 mb-3">
                        <span className="check-icon check-on-campus">
                          <FaCheck />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>


      <section className="py-5" id="student-life">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold">Student Life Essentials</h2>
            <p className="text-muted" style={{display:'none'}}>Health, dining, and digital resources to support your campus experience.</p>
          </div>
          <Row className="g-4">
            <Col md={6}>
              <Card className="shadow-sm resource-card h-100">
                <Card.Body>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <FaHeartbeat className="text-danger" />
                    <h3 className="h5 mb-0">Health & Wellness</h3>
                  </div>
                  <p className="text-muted mb-2">
                    {data.healthAndWellness.healthCenter.location} |{" "}
                    {data.healthAndWellness.healthCenter.hours}
                  </p>
                  <p className="mb-2">
                    <FaPhone className="me-2 text-success" />
                    {data.healthAndWellness.healthCenter.phone}
                  </p>
                  <ul className="small text-muted ps-3">
                    {data.healthAndWellness.healthCenter.services.map((service) => (
                      <li key={service}>{service}</li>
                    ))}
                  </ul>
                  <p className="small text-muted mb-2">
                    <strong>Insurance:</strong> {data.healthAndWellness.insurance.notes}
                  </p>
                  <div className="mt-3">
                    <h4 className="h6 text-danger mb-2">Emergency Contacts</h4>
                    <ul className="small text-muted ps-3 mb-0">
                      {data.contacts.emergency.map((emergency) => (
                        <li key={emergency.service}>
                          <strong>{emergency.service}:</strong> {emergency.phone}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm resource-card h-100">
                <Card.Body>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <FaUtensils className="text-warning" />
                    <h3 className="h5 mb-0">Dining Options</h3>
                  </div>
                  {data.diningOptions.map((option) => (
                    <div key={option.name} className="mb-3 pb-3 border-bottom last-border-0">
                      <h4 className="h6 mb-1">{option.name}</h4>
                      <p className="small text-muted mb-1">{option.location}</p>
                      <p className="small mb-0">
                        <FaClock className="me-2 text-primary" />
                        {option.hours}
                      </p>
                      <small className="text-muted">Payment: {option.payment}</small>
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm resource-card h-100">
                <Card.Body>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <FaWifi className="text-success" />
                    <h3 className="h5 mb-0">Digital Setup</h3>
                  </div>
                  <p className="small text-muted mb-2">
                    <strong>Email:</strong> {data.techSetup.email.format} ({data.techSetup.email.setup})
                  </p>
                  <p className="small text-muted mb-2">
                    <strong>WiFi:</strong> {data.techSetup.wifi.network} – {data.techSetup.wifi.login}
                  </p>
                  <p className="small text-muted mb-2 d-flex align-items-center gap-2">
                    <FaLaptopCode className="text-primary" />
                    <span>
                      <strong>Student Portal:</strong> {data.techSetup.studentPortal.url}
                    </span>
                  </p>
                  <ul className="small text-muted ps-3 mt-2">
                    {data.techSetup.studentPortal.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm resource-card h-100">
                <Card.Body>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <FaMapMarkerAlt className="text-info" />
                    <h3 className="h5 mb-0">Main Campus</h3>
                  </div>
                  <p className="text-muted small mb-3">
                    Primary contact information for Debre Markos University.
                  </p>
                  <div className="mb-2">
                    <FaPhone className="me-2 text-success" />
                    <strong>Phone:</strong> {data.contacts.main.phone}
                  </div>
                  <div className="mb-2">
                    <FaEnvelope className="me-2 text-success" />
                    <strong>Email:</strong> {data.contacts.main.email}
                  </div>
                  <div className="mb-2">
                    <FaMapMarkerAlt className="me-2 text-success" />
                    <strong>Address:</strong> {data.contacts.main.address}
                  </div>
                  <div className="mt-3">
                    <a
                      className="btn btn-outline-primary btn-sm"
                      href={data.contacts.main.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit DMU Website
                      <FaArrowRight className="ms-2" />
                    </a>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>


      <Container className="py-5">
        <Row className="align-items-start g-4 justify-content-center">
          <Col md={8}>
            <h2 className="fw-bold mb-3">Success Tips for New Students</h2>
            <p className="text-muted" style={{display:'none'}}>Keep these reminders handy during your first semester to stay organized and confident.</p>
            <ul className="list-unstyled success-tips">
              {data.successTips.map((tip) => (
                <li key={tip}>
                  <FaArrowRight className="me-2 text-primary" />
                  {tip}
                </li>
              ))}
            </ul>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

