// frontend/src/pages/StudentProfilePage.jsx
import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Container, Row, Col, Card, Form, Button, InputGroup, Alert, Spinner } from "react-bootstrap";
import { FaPhone, FaCalendarAlt, FaMapMarkerAlt, FaGraduationCap, FaSave, FaEdit, FaTimes } from "react-icons/fa";

export default function StudentProfilePage() {
  const [profile, setProfile] = useState({
    name: "",
    studentId: "",
    phone: "",
    dob: "",
    address: "",
    department_id: "",
    year: "",
    semester: "",
  });
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [originalProfile, setOriginalProfile] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    loadProfileAndDepartments();
  }, []);

  const loadProfileAndDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileRes, departmentsRes] = await Promise.all([
        API.get("/student/profile"),
        API.get("/departments"),
      ]);

      if (profileRes.data) {
        setProfile({
          name: profileRes.data.name || "",
          studentId: profileRes.data.studentId || "",
          phone: profileRes.data.phone || "",
          dob: profileRes.data.dob || "",
          address: profileRes.data.address || "",
          department_id: profileRes.data.department_id || "",
          year: profileRes.data.current_year || profileRes.data.year || "",
          semester: profileRes.data.current_semester || profileRes.data.semester || "",
        });
        setOriginalProfile(profileRes.data);
      }
      setDepartments(departmentsRes.data || []);
    } catch (err) {
      console.error("Failed to load student profile or departments:", err);
      setError("Failed to load profile data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      // Map frontend field names to backend field names
      const profileData = {
        ...profile,
        currentYear: profile.year,
        currentSemester: profile.semester,
      };
      await API.put("/student/profile", profileData);
      setOriginalProfile(profile); // Update original after successful save
      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setError(err.response?.data?.message || "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setProfile(originalProfile); // Revert to original profile data
    setIsEditing(false);
    setError(null);
    setSuccessMessage(null);
  };

  if (loading && !profile.id) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading student profile...</p>
      </Container>
    );
  }

  if (error && !isEditing) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="text-center shadow-sm">
          {error}
          <Button variant="link" onClick={loadProfileAndDepartments} className="alert-link">
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">Student Profile</h2>
        {!isEditing ? (
          <Button variant="outline-primary" onClick={() => setIsEditing(true)} className="d-flex align-items-center gap-2">
            <FaEdit /> Edit Profile
          </Button>
        ) : (
          <div className="d-flex gap-2">
            <Button variant="secondary" onClick={handleCancelEdit} className="d-flex align-items-center gap-2">
              <FaTimes /> Cancel
            </Button>
            <Button variant="success" onClick={handleSubmit} className="d-flex align-items-center gap-2" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : <FaSave />} Save Changes
            </Button>
          </div>
        )}
      </div>
      {successMessage && <Alert variant="success" className="shadow-sm">{successMessage}</Alert>}
      {error && isEditing && <Alert variant="danger" className="shadow-sm">{error}</Alert>}
      <Card className="shadow-lg mb-4">
        <Card.Header as="h5" className="bg-primary text-white">Personal Information</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group controlId="name">
                  <Form.Label>Full Name</Form.Label>
                  <InputGroup className="shadow-sm">
                    <Form.Control
                      type="text"
                      name="name"
                      value={profile.name}
                      disabled
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="studentId">
                  <Form.Label>Student ID</Form.Label>
                  <InputGroup className="shadow-sm">
                    <Form.Control
                      type="text"
                      name="studentId"
                      value={profile.studentId}
                      disabled
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group controlId="phone">
                  <Form.Label>Phone</Form.Label>
                  <InputGroup className="shadow-sm">
                    <InputGroup.Text><FaPhone /></InputGroup.Text>
                    <Form.Control
                      type="text"
                      name="phone"
                      value={profile.phone || ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="dob">
                  <Form.Label>Date of Birth</Form.Label>
                  <InputGroup className="shadow-sm">
                    <InputGroup.Text><FaCalendarAlt /></InputGroup.Text>
                    <Form.Control
                      type="date"
                      name="dob"
                      value={profile.dob ? profile.dob.substring(0, 10) : ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3" controlId="address">
              <Form.Label>Address</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaMapMarkerAlt /></InputGroup.Text>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="address"
                  value={profile.address || ""}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </InputGroup>
            </Form.Group>
            <Row className="mb-3">
              <Col md={4}>
                <Form.Group controlId="department_id">
                  <Form.Label>Department / Program</Form.Label>
                  <InputGroup className="shadow-sm">
                    <InputGroup.Text><FaGraduationCap /></InputGroup.Text>
                    <Form.Select
                      name="department_id"
                      value={profile.department_id || ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                    >
                      <option value="">Select Department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </Form.Select>
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="year">
                  <Form.Label>Year</Form.Label>
                  <InputGroup className="shadow-sm">
                    <Form.Control
                      type="number"
                      min="1"
                      max="5"
                      name="year"
                      value={profile.year || ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="semester">
                  <Form.Label>Semester</Form.Label>
                  <InputGroup className="shadow-sm">
                    <Form.Control
                      type="number"
                      min="1"
                      max="2"
                      name="semester"
                      value={profile.semester || ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
            {!isEditing && (
              <div className="text-center mt-4">
                <p className="text-muted">Click 'Edit Profile' to make changes.<br/>Your data is used only for request processing context.</p>
              </div>
            )}
            {isEditing && (
              <div className="d-flex justify-content-end gap-2 mt-4">
                <Button variant="secondary" onClick={handleCancelEdit} disabled={loading}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : "Save Changes"}
                </Button>
              </div>
            )}
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
