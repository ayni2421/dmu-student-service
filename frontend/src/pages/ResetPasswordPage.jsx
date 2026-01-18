import React, { useState } from "react";
import { Alert, Button, Card, Form, Container, Row, Col, InputGroup } from "react-bootstrap";
import { useLocation, useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { FaLock } from "react-icons/fa";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function ResetPasswordPage() {
  const query = useQuery();
  const navigate = useNavigate();
  const token = query.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await API.post("/auth/reset-password", { token, password });
      setMessage("Password updated. Redirecting to login…");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      console.error("Reset password failed", err);
      setError(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <Container className="mt-5">
        <Card className="mx-auto shadow-sm" style={{ maxWidth: 420 }}>
          <Card.Body>
            <Alert variant="danger" className="mb-0">
              Invalid or missing reset token. Please use the link from your email.
            </Alert>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={5}>
          <Card className="shadow-lg">
            <Card.Body>
              <Card.Title className="mb-3 text-center text-primary">Reset Password</Card.Title>
              {message && <Alert variant="success">{message}</Alert>}
              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="newPassword">
                  <Form.Label>New password</Form.Label>
                  <InputGroup className="shadow-sm">
                    <InputGroup.Text><FaLock /></InputGroup.Text>
                    <Form.Control
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      minLength={6}
                      required
                    />
                  </InputGroup>
                </Form.Group>
                <Form.Group className="mb-3" controlId="confirmPassword">
                  <Form.Label>Confirm new password</Form.Label>
                  <InputGroup className="shadow-sm">
                    <InputGroup.Text><FaLock /></InputGroup.Text>
                    <Form.Control
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      minLength={6}
                      required
                    />
                  </InputGroup>
                </Form.Group>
                <Button type="submit" className="w-100 mt-3" variant="primary" disabled={submitting}>
                  {submitting ? "Updating…" : "Update password"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

