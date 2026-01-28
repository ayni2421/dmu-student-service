import { Link } from "react-router-dom";
import campusBackground from "../assets/campus.jpg";
import mensDormitory from "../assets/mens-dormitory.jpg";
import scienceComplex from "../assets/science-complex.jpg";
import studentCenter from "../assets/student-center.jpg";

import logoImage from "../assets/logo.png";

import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";
import { useEffect, useMemo, useState } from "react";
import API from "../services/api"; // Import API for department fetching
import { Container, Row, Col, Card } from "react-bootstrap";
import { FaArrowRight } from "react-icons/fa";

export default function LandingPage() {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.3 });


  const [campusInfo, setCampusInfo] = useState(null);

  useEffect(() => {
    const fetchCampusInfo = async () => {
      try {
        const response = await API.get("/campus-info");
        setCampusInfo(response.data);
      } catch (err) {
        console.error("Failed to fetch campus info:", err);
      }
    };
    fetchCampusInfo();

  }, []);

  const heroStats = campusInfo?.hero?.stats || [
    { label: "Active Students & Staff", value: "15,000+" },
    { label: "Academic Programs", value: "45+" },
    { label: "Support Offices", value: "20+" },
  ];

  const quickFacts = useMemo(() => {
    if (!campusInfo) {
      return [
        { label: "Founded", value: "2005" },
        { label: "Location", value: "Debre Markos, East Gojjam" },
        { label: "Colleges", value: "8 colleges & schools" },
        { label: "Motto", value: "Grow Wiser at the Water Tower" },
      ];
    }
    return [
      { label: "Founded", value: "2005" },
      {
        label: "Location",
        value: "Debre Markos, East Gojjam",
      },
      {
        label: "Main Line",
        value: campusInfo.contacts?.main?.phone || "+251-58-771-1111",
      },
      {
        label: "Website",
        value: campusInfo.officialSite?.url?.replace("https://", "").replace("http://", ""),
      },
    ];
  }, [campusInfo]);



  return (
    <>
{/* Hero Section */}
      <div
        className="hero-section text-white text-center py-5 d-flex align-items-center justify-content-center"
        style={{
          '--hero-slide-1': `url(${campusBackground})`,
          '--hero-slide-2': `url(${mensDormitory})`,
          '--hero-slide-3': `url(${scienceComplex})`,
          '--hero-slide-4': `url(${studentCenter})`,
        }}
      >
        <Container className="hero-container text-white">
          <Row className="align-items-center">
            <Col lg={6} className="text-lg-start text-center mb-4 mb-lg-0">
              <div className="hero-content">
                <div className="hero-logo-section mb-4">
                  <img 
                    src={logoImage} 
                    alt="University Logo" 
                    className="hero-logo-main"
                  />
                </div>
                <h1 className="display-4 mb-3">🎓 University Online Student Service Center</h1>
                <p className="lead mb-4">Your digital hub for all student services. Request transcripts, certificates, and academic documents online. Track applications and manage your academic needs with ease.</p>
                
                <div className="hero-cta-section">
                  <div className="cta-buttons-small">
                    <Link to="/login" className="small-btn small-btn-primary">
                      <span className="small-btn-icon">🚀</span>
                      <span className="small-btn-text">Login</span>
                      <FaArrowRight className="small-btn-arrow" />
                    </Link>
                    
                    <Link to="/register" className="small-btn small-btn-secondary">
                      <span className="small-btn-icon">✨</span>
                      <span className="small-btn-text">Register</span>
                      <FaArrowRight className="small-btn-arrow" />
                    </Link>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col lg={6} className="d-none d-lg-block">
              <div className="hero-image-section">
                <div className="hero-image-stack">
                  <div className="hero-image-card hero-image-1">
                    <img src={studentCenter} alt="Student Center" />
                    <div className="image-overlay">
                      <h5>Student Center</h5>
                      <p>Modern facilities for student life</p>
                    </div>
                  </div>
                  <div className="hero-image-card hero-image-2">
                    <img src={scienceComplex} alt="Academic Buildings" />
                    <div className="image-overlay">
                      <h5>Academic Excellence</h5>
                      <p>State-of-the-art learning spaces</p>
                    </div>
                  </div>
                  <div className="hero-image-card hero-image-3">
                    <img src={mensDormitory} alt="Campus Life" />
                    <div className="image-overlay">
                      <h5>Campus Community</h5>
                      <p>Vibrant student community</p>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* About the University Section */}
      <section className="container mt-5 py-5">
        <Row className="align-items-center g-4">
          <Col md={6}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <img
                src={logoImage}
                alt="DMU logo"
                style={{ width: 64, height: 64 }}
                className="rounded shadow-sm"
              />
              <div>
                <p className="text-uppercase fw-semibold mb-1" style={{color: 'var(--secondary-blue)'}}>About Debre Markos University</p>
                <h2 className="mb-0" style={{color: 'var(--primary-blue)', fontWeight: '700'}}>Serving 15,000+ students since 2005.</h2>
              </div>
            </div>
            <p className="lead text-muted">
              Debre Markos University (DMU) is a public institution in East Gojjam serving 15,000+
              students across engineering, health sciences, business, natural sciences, and social
              science programs. Since 2005 we&apos;ve paired academic excellence with problem-solving
              research and community service.
            </p>
            <div className="d-flex flex-wrap gap-3 mt-4">
              <a
                href={campusInfo?.officialSite?.url || "http://www.dmu.edu.et"}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-primary d-flex align-items-center gap-2"
              >
                Visit dmu.edu.et <FaArrowRight />
              </a>
            </div>
          </Col>
          <Col md={6}>
            <Card className="shadow-sm h-100">
              <Card.Body>
                <h5 className="text-uppercase text-muted mb-3">Quick facts</h5>
                <Row className="g-3">
                  {quickFacts.map((fact) => (
                    <Col xs={6} key={fact.label}>
                      <div className="border rounded p-3 h-100">
                        <p className="text-muted text-uppercase small mb-1">{fact.label}</p>
                        <p className="fw-bold mb-0">{fact.value}</p>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </section>

      {/* Campus Life Split Images Section */}
      <section className="py-5" style={{background: 'var(--background-white)'}}>
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-2" style={{color: 'var(--primary-blue)'}}>Experience Campus Life</h2>
            <p className="text-muted">Discover the vibrant community and modern facilities at DMU</p>
          </div>
          <Row className="g-4 align-items-center">
            <Col md={6}>
              <div className="position-relative overflow-hidden rounded shadow-lg" style={{
                height: '400px',
                transition: 'transform 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <img 
                  src={studentCenter} 
                  alt="DMU Campus Life" 
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div className="position-absolute bottom-0 start-0 end-0 p-4" style={{
                  background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)'
                }}>
                  <h4 className="text-white fw-bold mb-1">Faculty Cafe & Lounge</h4>
                  <p className="text-white-50 mb-0 small">Dedicated space for university staff and lecturers</p>
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="position-relative overflow-hidden rounded shadow-lg" style={{
                height: '400px',
                transition: 'transform 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <img 
                  src={mensDormitory} 
                  alt="DMU Student Life" 
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div className="position-absolute bottom-0 start-0 end-0 p-4" style={{
                  background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)'
                }}>
                  <h4 className="text-white fw-bold mb-1">Student Community</h4>
                  <p className="text-white-50 mb-0 small">Join a diverse and vibrant student body</p>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Stats Section */}
      <section className="stats-section py-5 position-relative" ref={ref} style={{
        background: 'linear-gradient(135deg, var(--primary-blue) 0%, var(--primary-blue-light) 50%, var(--secondary-blue) 100%)',
        color: 'var(--text-light)'
      }}>
        <div className="position-absolute inset-0" style={{
          background: 'radial-gradient(circle at 20% 80%, rgba(96, 165, 250, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(234, 179, 8, 0.1) 0%, transparent 50%)'
        }}></div>
        <Container className="position-relative">
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3" style={{color: 'var(--text-light)'}}>University at a Glance</h2>
            <p className="lead opacity-90">Pioneering education in East Gojjam since 2005</p>
          </div>
          <Row className="d-flex justify-content-center flex-wrap g-4">
            {heroStats.map((stat, index) => (
              <Col md={3} key={stat.label}>
                <Card className="bg-white text-dark shadow-lg h-100 border-0 position-relative overflow-hidden" style={{
                  background: 'linear-gradient(135deg, var(--background-white) 0%, var(--background-lighter) 100%)',
                  transform: inView ? 'translateY(0)' : 'translateY(30px)',
                  transition: 'transform 0.6s ease-out',
                  transitionDelay: `${index * 0.1}s`
                }}>
                  <div className="position-absolute top-0 end-0 opacity-25" style={{
                    width: '80px',
                    height: '80px',
                    background: `radial-gradient(circle, var(--accent-blue) 0%, transparent 70%)`,
                    borderRadius: '50%',
                    transform: 'translate(30px, -30px)'
                  }}></div>
                  <Card.Body className="position-relative">
                    <Card.Title className="display-4 fw-bold mb-2" style={{color: 'var(--secondary-blue)'}}>
                      {inView ? <CountUp end={parseInt(stat.value.replace(/[^\d]/g, '')) || 0} duration={2.5 + index * 0.3} /> : 0}
                    </Card.Title>
                    <Card.Text className="text-muted fw-medium">{stat.label}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
          <div className="mt-5 pt-4 text-center">
            <p className="text-light opacity-85 mb-4">Trusted by thousands of students and faculty members</p>
            <div className="d-flex justify-content-center gap-4 flex-wrap">
              <div className="text-center p-3 rounded-3" style={{background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)'}}>
                <div className="h4 mb-2" style={{color: 'var(--accent-gold)'}}>⭐⭐⭐⭐⭐</div>
                <small className="text-light opacity-75 d-block">Student Satisfaction</small>
              </div>
              <div className="text-center p-3 rounded-3" style={{background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)'}}>
                <div className="h4 mb-2" style={{color: 'var(--success)'}}>98%</div>
                <small className="text-light opacity-75 d-block">Graduation Rate</small>
              </div>
              <div className="text-center p-3 rounded-3" style={{background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)'}}>
                <div className="h4 mb-2" style={{color: 'var(--accent-blue)'}}>24/7</div>
                <small className="text-light opacity-75 d-block">Support Available</small>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
