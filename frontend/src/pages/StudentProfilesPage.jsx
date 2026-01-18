import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import { Button, Card, Col, Form, InputGroup, Row, Spinner, Table, Modal, Toast, ToastContainer } from "react-bootstrap";
import { FaEdit, FaTrash, FaSearch, FaUserPlus } from "react-icons/fa";

export default function StudentProfilesPage() {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    enrollment_year: "",
    department_id: "",
    address: "",
  });
  const [departments, setDepartments] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  useEffect(() => {
    fetchStudents();
    fetchDepartments();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/admin/students");
      setStudents(Array.isArray(res.data) ? res.data : res.data.students || []);
    } catch (err) {
      console.error("Failed to load students", err);
      setError("Unable to load student profiles. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await API.get("/admin/departments");
      setDepartments(Array.isArray(res.data) ? res.data : res.data.departments || []);
    } catch (err) {
      console.error("Failed to load departments", err);
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase()) ||
      (student.StudentProfile && student.StudentProfile.phone &&
        student.StudentProfile.phone.toLowerCase().includes(search.toLowerCase())) ||
      (student.StudentProfile && student.StudentProfile.address &&
        student.StudentProfile.address.toLowerCase().includes(search.toLowerCase())) ||
      (student.StudentProfile && student.StudentProfile.Department &&
        student.StudentProfile.Department.name.toLowerCase().includes(search.toLowerCase()))
  );

  const openAddModal = () => {
    setIsEditing(false);
    setCurrentStudent(null);
    setFormValues({
      name: "",
      email: "",
      phone: "",
      dob: "",
      enrollment_year: "",
      department_id: "",
      address: "",
    });
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setIsEditing(true);
    setCurrentStudent(student);
    setFormValues({
      name: student.name || "",
      email: student.email || "",
      phone: student.StudentProfile?.phone || "",
      dob: student.StudentProfile?.dob ? new Date(student.StudentProfile.dob).toISOString().split("T")[0] : "",
      enrollment_year: student.StudentProfile?.enrollment_year || "",
      department_id: student.StudentProfile?.department_id || "",
      address: student.StudentProfile?.address || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentStudent(null);
    setSaving(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const sanitizedValues = Object.entries(formValues).reduce((acc, [key, value]) => {
      if (key === "name" || key === "email") {
        acc[key] = value.trim();
        return acc;
      }

      if (value === "" || value === null || typeof value === "undefined") {
        return acc;
      }

      if (key === "department_id" || key === "enrollment_year") {
        acc[key] = Number(value);
        return acc;
      }

      acc[key] = value;
      return acc;
    }, {});

    try {
      let res;
      if (isEditing) {
        // Update existing student
        res = await API.put(`/admin/students/${currentStudent.id}`, sanitizedValues);
        setStudents((prev) =>
          prev.map((s) => (s.id === currentStudent.id ? { ...s, ...res.data.user, StudentProfile: res.data.studentProfile } : s))
        );
        setToast({ show: true, message: "Student profile updated successfully!", variant: "success" });
      } else {
        // Add new student
        res = await API.post("/admin/students", sanitizedValues);
        setStudents((prev) => [...prev, { ...res.data.user, StudentProfile: res.data.studentProfile }]);
        const tempPassword = res.data.tempPassword ? ` Temporary password: ${res.data.tempPassword}` : "";
        setToast({ show: true, message: `New student added successfully!${tempPassword}`, variant: "success" });
      }
      closeModal();
    } catch (err) {
      console.error("Failed to save student", err);
      const errorMessage = err.response?.data?.message || "Failed to save student. Please check inputs and try again.";
      setError(errorMessage);
      setToast({ show: true, message: errorMessage, variant: "danger" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this student profile and associated user?");
    if (!confirmDelete) return;

    try {
      await API.delete(`/admin/students/${id}`);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setToast({ show: true, message: "Student and associated profile deleted successfully!", variant: "success" });
    } catch (err) {
      console.error("Failed to delete student", err);
      const errorMessage = err.response?.data?.message || "Failed to delete student. Please try again.";
      setError(errorMessage);
      setToast({ show: true, message: errorMessage, variant: "danger" });
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <Spinner animation="border" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <Button variant="outline-light" size="sm" onClick={fetchStudents}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0" style={{ color: 'var(--primary-blue)' }}>Student Profiles Management</h2>
        <Button variant="primary" onClick={openAddModal} className="d-flex align-items-center gap-2">
          <FaUserPlus /> Add New Student
        </Button>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light" style={{ color: 'var(--text-dark)' }}>Filter and Search Students</Card.Header>
        <Card.Body>
          <InputGroup>
            <InputGroup.Text><FaSearch /></InputGroup.Text>
            <Form.Control
              placeholder="Search students by name, email, phone, address, or department"
              value={search}
              onChange={handleSearchChange}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light" style={{ color: 'var(--text-dark)' }}>All Student Profiles</Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table hover bordered size="sm" className="text-center">
              <thead style={{ backgroundColor: 'var(--primary-blue)', color: 'var(--text-light)' }}>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Enrollment Year</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-muted">
                      No student profiles found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.StudentProfile?.phone || "—"}</td>
                      <td>{student.StudentProfile?.Department?.name || "—"}</td>
                      <td>{student.StudentProfile?.enrollment_year || "—"}</td>
                      <td className="text-end">
                        <Button variant="outline-info" size="sm" className="me-2" onClick={() => openEditModal(student)}>
                          <FaEdit /> Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(student.id)}>
                          <FaTrash /> Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={closeModal} centered dialogClassName="modal-dialog-scrollable shadow-lg">
        <Modal.Header closeButton style={{ backgroundColor: 'var(--primary-blue)', color: 'var(--text-light)' }}>
          <Modal.Title>{isEditing ? "Edit Student Profile" : "Add New Student"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formValues.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                    className="shadow-sm"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formValues.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    required
                    disabled={isEditing} // Email usually not editable after creation
                    className="shadow-sm"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="phone"
                    value={formValues.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="shadow-sm"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dob"
                    value={formValues.dob}
                    onChange={handleChange}
                    placeholder="Enter date of birth"
                    className="shadow-sm"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Enrollment Year</Form.Label>
                  <Form.Control
                    type="number"
                    name="enrollment_year"
                    value={formValues.enrollment_year}
                    onChange={handleChange}
                    placeholder="Enter enrollment year"
                    className="shadow-sm"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Department</Form.Label>
                  <Form.Select
                    name="department_id"
                    value={formValues.department_id}
                    onChange={handleChange}
                    className="shadow-sm"
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                as="textarea"
                name="address"
                rows={3}
                value={formValues.address}
                onChange={handleChange}
                placeholder="Enter address"
                className="shadow-sm"
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={closeModal} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1 }}>
        <Toast
          onClose={() => setToast({ ...toast, show: false })}
          show={toast.show}
          delay={4000}
          autohide
          bg={toast.variant}
          className="text-white"
        >
          <Toast.Header>
            <strong className="me-auto">Notification</strong>
          </Toast.Header>
          <Toast.Body>{toast.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}
