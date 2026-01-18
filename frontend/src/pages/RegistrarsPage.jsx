import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Container, Row, Col, Card, Button, Form, InputGroup, Table, Modal, Spinner, Alert } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaUser, FaInfoCircle, FaPhone } from 'react-icons/fa';

const RegistrarsPage = () => {
  const [registrars, setRegistrars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newRegistrar, setNewRegistrar] = useState({ name: '', description: '', contactInfo: '' });
  const [currentRegistrar, setCurrentRegistrar] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchRegistrars();
  }, []);

  const fetchRegistrars = async () => {
    setLoading(true);
    try {
      const response = await API.get('/registrars');
      setRegistrars(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching registrars:', error);
      setError('Failed to load registrars. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRegistrar = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post('/registrars', newRegistrar);
      setRegistrars([...registrars, response.data]);
      setNewRegistrar({ name: '', description: '', contactInfo: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding registrar:', error);
      alert('Failed to add registrar.');
    }
  };

  const handleUpdateRegistrar = async (e) => {
    e.preventDefault();
    if (!currentRegistrar) return;
    try {
      const response = await API.put(`/registrars/${currentRegistrar.id}`, currentRegistrar);
      setRegistrars(registrars.map((reg) => (reg.id === currentRegistrar.id ? response.data : reg)));
      setShowEditModal(false);
      setCurrentRegistrar(null);
    } catch (error) {
      console.error('Error updating registrar:', error);
      alert('Failed to update registrar.');
    }
  };

  const handleDeleteRegistrar = async (id) => {
    if (!window.confirm('Are you sure you want to delete this registrar?')) return;
    try {
      await API.delete(`/registrars/${id}`);
      setRegistrars(registrars.filter((reg) => reg.id !== id));
    } catch (error) {
      console.error('Error deleting registrar:', error);
      alert('Failed to delete registrar.');
    }
  };

  const filteredRegistrars = registrars.filter(
    (registrar) =>
      registrar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      registrar.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      registrar.contactInfo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading registrars...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="text-center shadow-sm">
          {error}
          <Button variant="link" onClick={fetchRegistrars} className="alert-link">
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">Registrars Management</h2>
        <Button variant="primary" onClick={() => setShowAddModal(true)} className="d-flex align-items-center gap-2">
          <FaPlus /> Add New Registrar
        </Button>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Search Registrars</Card.Header>
        <Card.Body>
          <InputGroup>
            <InputGroup.Text><FaSearch /></InputGroup.Text>
            <Form.Control
              placeholder="Search registrars by name, description, or contact info"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Existing Registrars</Card.Header>
        <Card.Body>
          {filteredRegistrars.length === 0 ? (
            <p className="text-center text-muted">No registrars found.</p>
          ) : (
            <Table striped bordered hover responsive className="text-center">
              <thead className="table-primary text-white">
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Contact Info</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrars.map((registrar) => (
                  <tr key={registrar.id}>
                    <td className="align-middle fw-semibold">{registrar.name}</td>
                    <td className="align-middle text-muted small">{registrar.description}</td>
                    <td className="align-middle text-info">{registrar.contactInfo || 'N/A'}</td>
                    <td className="align-middle">
                      <Button variant="outline-info" size="sm" className="me-2" onClick={() => {
                        setCurrentRegistrar(registrar);
                        setShowEditModal(true);
                      }}>
                        <FaEdit /> Edit
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDeleteRegistrar(registrar.id)}>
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

      {/* Add Registrar Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add New Registrar</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddRegistrar}>
            <Form.Group className="mb-3">
              <Form.Label>Registrar Name</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaUser /></InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Enter registrar name"
                  value={newRegistrar.name}
                  onChange={(e) => setNewRegistrar({ ...newRegistrar, name: e.target.value })}
                  required
                />
              </InputGroup>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaInfoCircle /></InputGroup.Text>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Enter registrar description"
                  value={newRegistrar.description}
                  onChange={(e) => setNewRegistrar({ ...newRegistrar, description: e.target.value })}
                />
              </InputGroup>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Contact Info</Form.Label>
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaPhone /></InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Enter contact information"
                  value={newRegistrar.contactInfo}
                  onChange={(e) => setNewRegistrar({ ...newRegistrar, contactInfo: e.target.value })}
                />
              </InputGroup>
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Add Registrar
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit Registrar Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Edit Registrar</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentRegistrar && (
            <Form onSubmit={handleUpdateRegistrar}>
              <Form.Group className="mb-3">
                <Form.Label>Registrar Name</Form.Label>
                <InputGroup className="shadow-sm">
                  <InputGroup.Text><FaUser /></InputGroup.Text>
                  <Form.Control
                    type="text"
                    value={currentRegistrar.name}
                    onChange={(e) => setCurrentRegistrar({ ...currentRegistrar, name: e.target.value })}
                    required
                  />
                </InputGroup>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <InputGroup className="shadow-sm">
                  <InputGroup.Text><FaInfoCircle /></InputGroup.Text>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={currentRegistrar.description}
                    onChange={(e) => setCurrentRegistrar({ ...currentRegistrar, description: e.target.value })}
                  />
                </InputGroup>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Contact Info</Form.Label>
                <InputGroup className="shadow-sm">
                  <InputGroup.Text><FaPhone /></InputGroup.Text>
                  <Form.Control
                    type="text"
                    value={currentRegistrar.contactInfo}
                    onChange={(e) => setCurrentRegistrar({ ...currentRegistrar, contactInfo: e.target.value })}
                  />
                </InputGroup>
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

export default RegistrarsPage;
