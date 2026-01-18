import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { FaFacebook, FaTwitter, FaGlobe } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-auto">
      <Container>
        <Row className="align-items-center">
          <Col md={6}>
            <p className="mb-2">
              © {new Date().getFullYear()} Debre Markos University | All Rights Reserved
            </p>
            <p className="mb-0 small text-muted">
              Empowering learners across Ethiopia
            </p>
          </Col>
          <Col md={6} className="text-md-end">
            <div className="d-flex justify-content-md-end justify-content-center gap-3">
              <a
                href="https://web.facebook.com/dmu.edu"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light"
                aria-label="Facebook"
              >
                <FaFacebook size={20} />
              </a>
              <a
                href="https://x.com/dmu_ethiopia"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light"
                aria-label="Twitter"
              >
                <FaTwitter size={20} />
              </a>
              <a
                href="http://www.dmu.edu.et"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light"
                aria-label="Official Website"
              >
                <FaGlobe size={20} />
              </a>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}
