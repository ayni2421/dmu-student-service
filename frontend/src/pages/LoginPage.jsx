// frontend/src/pages/LoginPage.jsx
import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup } from "react-bootstrap";
import { FaEnvelope, FaLock } from "react-icons/fa";

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const nav = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Show message if redirected due to token expiration
    if (searchParams.get("expired") === "true") {
      setError("Your session has expired. Please login again.");
    }
  }, [searchParams]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      nav("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      width: "100vw",
      background: "#f5f7fa",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative"
    }}>
      <Container className="mt-5" style={{ position: "relative", zIndex: 2 }}>
        <Row className="justify-content-center">
          <Col md={5}>
            <Card className="p-4 border-0 shadow-lg rounded-4" style={{
              background: "#fff",
              color: "#344054"
            }}>
              <Card.Body>
                <Card.Title className="text-center mb-4" style={{ color: "#172554", fontWeight: 800, fontSize: '2rem', letterSpacing: '.01em' }}>Login</Card.Title>
                {error && <Alert variant="danger" style={{ background: '#f87171', color: '#fff', border: 'none' }}>{error}</Alert>}
                <Form onSubmit={submit}>
                  <Form.Group className="mb-3" controlId="formBasicEmail">
                    <Form.Label style={{ color: "#344054", fontWeight: 600 }}>Email address</Form.Label>
                    <InputGroup className="shadow-sm">
                      <InputGroup.Text style={{ background: "#e0e7ef", color: "#2563eb", border: 'none' }}><FaEnvelope /></InputGroup.Text>
                      <Form.Control
                        type="email"
                        placeholder="Enter email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{
                          background: "#fff",
                          color: "#172554",
                          border: "1.5px solid #d3dae6",
                          borderRadius: '0 0.375rem 0.375rem 0',
                          fontWeight: 500
                        }}
                      />
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3" controlId="formBasicPassword">
                    <Form.Label style={{ color: "#344054", fontWeight: 600 }}>Password</Form.Label>
                    <InputGroup className="shadow-sm">
                      <InputGroup.Text style={{ background: "#e0e7ef", color: "#2563eb", border: 'none' }}><FaLock /></InputGroup.Text>
                      <Form.Control
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                          background: "#fff",
                          color: "#172554",
                          border: "1.5px solid #d3dae6",
                          borderRadius: '0 0.375rem 0.375rem 0',
                          fontWeight: 500
                        }}
                      />
                    </InputGroup>
                  </Form.Group>
                  <Button
                    type="submit"
                    className="w-100 mt-2"
                    style={{
                      background: '#2563eb',
                      border: 'none',
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: '1.08rem',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 20px 0 #2563eb2b'
                    }}
                    onMouseOver={e => (e.target.style.background='#1d4ed8')}
                    onMouseOut={e => (e.target.style.background='#2563eb')}
                  >
                    Login
                  </Button>
                </Form>
                <div className="text-center mt-3">
                  <Link to="/forgot-password" style={{ color: "#2563eb", fontWeight: 500, textDecoration: "underline" }}>Forgot password?</Link>
                </div>
                <div className="text-center mt-2">
                  <span style={{color:'#6b7280'}}>Don't have an account? </span><Link to="/register" style={{ color:'#2563eb', textDecoration: "underline", fontWeight: 700 }}>Register</Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
