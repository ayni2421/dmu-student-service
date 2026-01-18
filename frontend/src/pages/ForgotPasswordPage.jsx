import React, { useState } from "react";
import { Alert, Button, Card, Form, InputGroup } from "react-bootstrap";
import { FaEnvelope } from "react-icons/fa";
import API from "../services/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await API.post("/auth/forgot-password", { email });
      setMessage("If an account exists for that email, a reset link has been sent.");
      setEmail("");
    } catch (err) {
      console.error("Forgot password failed", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mt-5">
      <Card className="mx-auto shadow-lg" style={{ maxWidth: 420 }}>
        <Card.Body>
          <Card.Title className="mb-3 text-center text-primary">Forgot Password</Card.Title>
          <p className="text-muted small mb-4">
            Enter the email associated with your account and we&apos;ll send you a link to reset
            your password.
          </p>

          {message && <Alert variant="success">{message}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email address</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text>
                  <FaEnvelope />
                </InputGroup.Text>
                <Form.Control
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </InputGroup>
            </Form.Group>

            <Button type="submit" className="w-100" disabled={submitting}>
              {submitting ? "Sending..." : "Send reset link"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

