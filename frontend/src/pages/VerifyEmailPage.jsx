import React, { useEffect, useState } from "react";
import { Alert, Button, Card, Spinner, Container, Row, Col } from "react-bootstrap";
import { useLocation, useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function VerifyEmailPage() {
  const query = useQuery();
  const navigate = useNavigate();
  const token = query.get("token");

  const [status, setStatus] = useState("loading"); // loading | success | error
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Verification token missing.");
        return;
      }
      try {
        const res = await API.get(`/auth/verify-email?token=${token}`);
        setStatus("success");
        setMessage(res.data?.message || "Email verified successfully!");
      } catch (err) {
        console.error("Email verification failed", err);
        setStatus("error");
        setMessage(err.response?.data?.message || "Verification failed or link expired.");
      }
    };
    verify();
  }, [token]);

  const goToLogin = () => navigate("/login");

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <Card className="mx-auto text-center shadow-lg" style={{ maxWidth: 480 }}>
            <Card.Body>
              <Card.Title className="mb-4 text-primary">Email Verification</Card.Title>
              {status === "loading" && (
                <div className="text-center py-3">
                  <Spinner animation="border" variant="primary" className="me-2" />
                  <p className="mt-2 text-muted">Verifying your email…</p>
                </div>
              )}
              {status !== "loading" && (
                <Alert variant={status === "success" ? "success" : "danger"} className="mt-3 shadow-sm d-flex align-items-center justify-content-center gap-2">
                  {status === "success" ? <FaCheckCircle /> : <FaTimesCircle />}
                  {message}
                </Alert>
              )}
              {status !== "loading" && (
                <Button variant="primary" onClick={goToLogin} className="mt-4">
                  Go to login
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

