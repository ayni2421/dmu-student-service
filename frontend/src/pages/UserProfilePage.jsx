// frontend/src/pages/UserProfilePage.jsx
import React, { useContext, useState, useEffect } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { Container, Row, Col, Card, Form, Button, InputGroup, Alert, Spinner } from "react-bootstrap";
import { FaUser, FaEnvelope, FaSave, FaEdit, FaTimes } from "react-icons/fa";

export default function UserProfilePage() {
  const { user, updateUser } = useContext(AuthContext);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [originalName, setOriginalName] = useState(user?.name || "");

  useEffect(() => {
    setProfileName(user?.name || "");
    setOriginalName(user?.name || "");
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await API.put("/user/profile", { name: profileName });
      updateUser(res.data); // Update user context
      setOriginalName(profileName); // Update original name
      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      console.error("User profile update failed:", err);
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setProfileName(originalName); // Revert to original name
    setIsEditing(false);
    setError(null);
    setSuccessMessage(null);
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">User Profile</h2>
        {!isEditing ? (
          <Button variant="outline-primary" onClick={() => setIsEditing(true)} className="d-flex align-items-center gap-2">
            <FaEdit /> Edit Profile
          </Button>
        ) : (
          <div className="d-flex gap-2">
            <Button variant="secondary" onClick={handleCancelEdit} className="d-flex align-items-center gap-2" disabled={loading}>
              <FaTimes /> Cancel
            </Button>
            <Button variant="success" onClick={handleSave} className="d-flex align-items-center gap-2" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : <FaSave />} Save Changes
            </Button>
          </div>
        )}
      </div>

      {successMessage && <Alert variant="success" className="shadow-sm">{successMessage}</Alert>}
      {error && isEditing && <Alert variant="danger" className="shadow-sm">{error}</Alert>}

      <Card className="shadow-lg mb-4">
        <Card.Header as="h5" className="bg-primary text-white">Account Information</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSave}>
            <Form.Group className="mb-3" controlId="userName">
              <Form.Label>Name</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaUser /></InputGroup.Text>
                <Form.Control
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                  disabled={!isEditing}
                />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3" controlId="userEmail">
              <Form.Label>Email</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaEnvelope /></InputGroup.Text>
                <Form.Control
                  type="email"
                  value={user?.email || ""}
                  disabled
                />
              </InputGroup>
            </Form.Group>
          </Form>
          {!isEditing && (
            <div className="text-center mt-4">
              <p className="text-muted">Click 'Edit Profile' to make changes.</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
