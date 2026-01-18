import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Container, Row, Col, Card, Button, Form, InputGroup, Table, Modal, Spinner } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';

const LabsPage = () => {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newLab, setNewLab] = useState({ name: '', description: '', imageUrl: '' });
  const [currentLab, setCurrentLab] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    setLoading(true);
    try {
      const response = await API.get('/labs');
      setLabs(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching labs:', error);
      setError('Failed to load labs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLab = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post('/labs', newLab);
      setLabs([...labs, response.data]);
      setNewLab({ name: '', description: '', imageUrl: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding lab:', error);
      alert('Failed to add lab.');
    }
  };

  const handleUpdateLab = async (e) => {
    e.preventDefault();
    if (!currentLab) return;
    try {
      const response = await API.put(`/labs/${currentLab.id}`, currentLab);
      setLabs(labs.map((lab) => (lab.id === currentLab.id ? response.data : lab)));
      setShowEditModal(false);
      setCurrentLab(null);
    } catch (error) {
      console.error('Error updating lab:', error);
      alert('Failed to update lab.');
    }
  };

  const handleDeleteLab = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lab?')) return;
    try {
      await API.delete(`/labs/${id}`);
      setLabs(labs.filter((lab) => lab.id !== id));
    } catch (error) {
      console.error('Error deleting lab:', error);
      alert('Failed to delete lab.');
    }
  };

  const filteredLabs = labs.filter(
    (lab) =>
      lab.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lab.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading labs...</p>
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
              <Button variant="primary" onClick={fetchLabs}>Retry</Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">Labs Management</h2>
        <Button variant="primary" onClick={() => setShowAddModal(true)} className="d-flex align-items-center gap-2">
          <FaPlus /> Add New Lab
        </Button>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Search Labs</Card.Header>
        <Card.Body>
          <InputGroup>
            <InputGroup.Text><FaSearch /></InputGroup.Text>
            <Form.Control
              placeholder="Search labs by name or description"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Existing Labs</Card.Header>
        <Card.Body>
          {filteredLabs.length === 0 ? (
            <p className="text-center text-muted">No labs found.</p>
          ) : (
            <Table striped bordered hover responsive className="text-center">
              <thead className="table-primary text-white">
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLabs.map((lab) => (
                  <tr key={lab.id}>
                    <td>
                      {lab.imageUrl ? (
                        <img src={lab.imageUrl} alt={lab.name} style={{ width: '50px', height: '50px', objectFit: 'cover' }} className="rounded-circle" />
                      ) : (
                        <FaPlus className="text-muted" size={20} />
                      )}
                    </td>
                    <td className="align-middle fw-semibold">{lab.name}</td>
                    <td className="align-middle text-muted small">{lab.description}</td>
                    <td className="align-middle">
                      <Button variant="outline-info" size="sm" className="me-2" onClick={() => {
                        setCurrentLab(lab);
                        setShowEditModal(true);
                      }}>
                        <FaEdit /> Edit
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDeleteLab(lab.id)}>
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

      {/* Add Lab Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add New Lab</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddLab}>
            <Form.Group className="mb-3">
              <Form.Label>Lab Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter lab name"
                value={newLab.name}
                onChange={(e) => setNewLab({ ...newLab, name: e.target.value })}
                required
                className="shadow-sm"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter lab description"
                value={newLab.description}
                onChange={(e) => setNewLab({ ...newLab, description: e.target.value })}
                className="shadow-sm"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Image URL (optional)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter image URL"
                value={newLab.imageUrl}
                onChange={(e) => setNewLab({ ...newLab, imageUrl: e.target.value })}
                className="shadow-sm"
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Add Lab
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit Lab Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Edit Lab</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentLab && (
            <Form onSubmit={handleUpdateLab}>
              <Form.Group className="mb-3">
                <Form.Label>Lab Name</Form.Label>
                <Form.Control
                  type="text"
                  value={currentLab.name}
                  onChange={(e) => setCurrentLab({ ...currentLab, name: e.target.value })}
                  required
                  className="shadow-sm"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={currentLab.description}
                  onChange={(e) => setCurrentLab({ ...currentLab, description: e.target.value })}
                  className="shadow-sm"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Image URL (optional)</Form.Label>
                <Form.Control
                  type="text"
                  value={currentLab.imageUrl}
                  onChange={(e) => setCurrentLab({ ...currentLab, imageUrl: e.target.value })}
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

export default LabsPage;
