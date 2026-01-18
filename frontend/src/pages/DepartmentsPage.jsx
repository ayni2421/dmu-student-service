import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Container, Row, Col, Card, Button, Form, InputGroup, Table, Modal, Spinner } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newDepartment, setNewDepartment] = useState({ name: '', description: '', yearsOfStudy: '' });
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await API.get('/departments');
      setDepartments(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching departments:', error);
      setError('Failed to load departments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post('/departments', newDepartment);
      setDepartments([...departments, response.data]);
      setNewDepartment({ name: '', description: '', yearsOfStudy: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding department:', error);
      alert('Failed to add department.');
    }
  };

  const handleUpdateDepartment = async (e) => {
    e.preventDefault();
    if (!currentDepartment) return;
    try {
      const response = await API.put(`/departments/${currentDepartment.id}`, currentDepartment);
      setDepartments(departments.map((dept) => (dept.id === currentDepartment.id ? response.data : dept)));
      setShowEditModal(false);
      setCurrentDepartment(null);
    } catch (error) {
      console.error('Error updating department:', error);
      alert('Failed to update department.');
    }
  };

  const handleDeleteDepartment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await API.delete(`/departments/${id}`);
      setDepartments(departments.filter((dept) => dept.id !== id));
    } catch (error) {
      console.error('Error deleting department:', error);
      alert('Failed to delete department.');
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDepartments = departments.filter((department) => {
    if (!normalizedQuery) return true;
    const name = department.name ? department.name.toLowerCase() : "";
    const description = department.description ? department.description.toLowerCase() : "";
    const years = department.yearsOfStudy ? department.yearsOfStudy.toString().toLowerCase() : "";
    return (
      name.includes(normalizedQuery) ||
      description.includes(normalizedQuery) ||
      years.includes(normalizedQuery)
    );
  });

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading departments...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Card className="shadow-sm">
          <Card.Body>
            <p className="text-danger text-center">{error}</p>
            <div className="text-center">
              <Button variant="primary" onClick={fetchDepartments}>Retry</Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">Departments Management</h2>
        <Button variant="primary" onClick={() => setShowAddModal(true)} className="d-flex align-items-center gap-2">
          <FaPlus /> Add New Department
        </Button>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Search Departments</Card.Header>
        <Card.Body>
          <InputGroup>
            <InputGroup.Text><FaSearch /></InputGroup.Text>
            <Form.Control
              placeholder="Search departments by name or description"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Existing Departments</Card.Header>
        <Card.Body>
          {filteredDepartments.length === 0 ? (
            <p className="text-center text-muted">No departments found.</p>
          ) : (
            <Table striped bordered hover responsive className="text-center">
              <thead className="table-primary text-white">
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Years of Study</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((department) => (
                  <tr key={department.id}>
                    <td className="align-middle fw-semibold">{department.name}</td>
                    <td className="align-middle text-muted small">{department.description}</td>
                    <td className="align-middle">{department.yearsOfStudy || 'N/A'}</td>
                    <td className="align-middle">
                      <Button variant="outline-info" size="sm" className="me-2" onClick={() => {
                        setCurrentDepartment(department);
                        setShowEditModal(true);
                      }}>
                        <FaEdit /> Edit
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDeleteDepartment(department.id)}>
                        <FaTrash /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Add Department Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add New Department</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddDepartment}>
            <Form.Group className="mb-3">
              <Form.Label>Department Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter department name"
                value={newDepartment.name}
                onChange={(e) => setNewDepartment({ ...newDepartment, name: e.target.value })}
                required
                className="shadow-sm"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter department description"
                value={newDepartment.description}
                onChange={(e) => setNewDepartment({ ...newDepartment, description: e.target.value })}
                className="shadow-sm"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Years of Study</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter years of study"
                value={newDepartment.yearsOfStudy}
                onChange={(e) => setNewDepartment({ ...newDepartment, yearsOfStudy: e.target.value })}
                className="shadow-sm"
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Add Department
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit Department Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Edit Department</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentDepartment && (
            <Form onSubmit={handleUpdateDepartment}>
              <Form.Group className="mb-3">
                <Form.Label>Department Name</Form.Label>
                <Form.Control
                  type="text"
                  value={currentDepartment.name}
                  onChange={(e) => setCurrentDepartment({ ...currentDepartment, name: e.target.value })}
                  required
                  className="shadow-sm"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={currentDepartment.description}
                  onChange={(e) => setCurrentDepartment({ ...currentDepartment, description: e.target.value })}
                  className="shadow-sm"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Years of Study</Form.Label>
                <Form.Control
                  type="number"
                  value={currentDepartment.yearsOfStudy}
                  onChange={(e) => setCurrentDepartment({ ...currentDepartment, yearsOfStudy: e.target.value })}
                  className="shadow-sm"
                />
              </Form.Group>
              <div className="d-flex justify-content-end gap-2">
                <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Save Changes
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default DepartmentsPage;
