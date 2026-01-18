import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Container, Row, Col, Card, Button, Form, InputGroup, Table, Modal, Spinner } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';

const BuildingsPage = () => {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newBuilding, setNewBuilding] = useState({ name: '', description: '', imageUrl: '' });
  const [currentBuilding, setCurrentBuilding] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    setLoading(true);
    try {
      const response = await API.get('/buildings');
      setBuildings(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching buildings:', error);
      setError('Failed to load buildings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBuilding = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post('/buildings', newBuilding);
      setBuildings([...buildings, response.data]);
      setNewBuilding({ name: '', description: '', imageUrl: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding building:', error);
      alert('Failed to add building.');
    }
  };

  const handleUpdateBuilding = async (e) => {
    e.preventDefault();
    if (!currentBuilding) return;
    try {
      const response = await API.put(`/buildings/${currentBuilding.id}`, currentBuilding);
      setBuildings(buildings.map((bldg) => (bldg.id === currentBuilding.id ? response.data : bldg)));
      setShowEditModal(false);
      setCurrentBuilding(null);
    } catch (error) {
      console.error('Error updating building:', error);
      alert('Failed to update building.');
    }
  };

  const handleDeleteBuilding = async (id) => {
    if (!window.confirm('Are you sure you want to delete this building?')) return;
    try {
      await API.delete(`/buildings/${id}`);
      setBuildings(buildings.filter((bldg) => bldg.id !== id));
    } catch (error) {
      console.error('Error deleting building:', error);
      alert('Failed to delete building.');
    }
  };

  const filteredBuildings = buildings.filter(
    (building) =>
      building.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      building.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading buildings...</p>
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
              <Button variant="primary" onClick={fetchBuildings}>Retry</Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">Buildings Management</h2>
        <Button variant="primary" onClick={() => setShowAddModal(true)} className="d-flex align-items-center gap-2">
          <FaPlus /> Add New Building
        </Button>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Search Buildings</Card.Header>
        <Card.Body>
          <InputGroup>
            <InputGroup.Text><FaSearch /></InputGroup.Text>
            <Form.Control
              placeholder="Search buildings by name or description"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Existing Buildings</Card.Header>
        <Card.Body>
          {filteredBuildings.length === 0 ? (
            <p className="text-center text-muted">No buildings found.</p>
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
                {filteredBuildings.map((building) => (
                  <tr key={building.id}>
                    <td>
                      {building.imageUrl ? (
                        <img src={building.imageUrl} alt={building.name} style={{ width: '50px', height: '50px', objectFit: 'cover' }} className="rounded-circle" />
                      ) : (
                        <FaPlus className="text-muted" size={20} />
                      )}
                    </td>
                    <td className="align-middle fw-semibold">{building.name}</td>
                    <td className="align-middle text-muted small">{building.description}</td>
                    <td className="align-middle">
                      <Button variant="outline-info" size="sm" className="me-2" onClick={() => {
                        setCurrentBuilding(building);
                        setShowEditModal(true);
                      }}>
                        <FaEdit /> Edit
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={() => handleDeleteBuilding(building.id)}>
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

      {/* Add Building Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Add New Building</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddBuilding}>
            <Form.Group className="mb-3">
              <Form.Label>Building Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter building name"
                value={newBuilding.name}
                onChange={(e) => setNewBuilding({ ...newBuilding, name: e.target.value })}
                required
                className="shadow-sm"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter building description"
                value={newBuilding.description}
                onChange={(e) => setNewBuilding({ ...newBuilding, description: e.target.value })}
                className="shadow-sm"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Image URL (optional)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter image URL"
                value={newBuilding.imageUrl}
                onChange={(e) => setNewBuilding({ ...newBuilding, imageUrl: e.target.value })}
                className="shadow-sm"
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Add Building
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit Building Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered dialogClassName="shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Edit Building</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentBuilding && (
            <Form onSubmit={handleUpdateBuilding}>
              <Form.Group className="mb-3">
                <Form.Label>Building Name</Form.Label>
                <Form.Control
                  type="text"
                  value={currentBuilding.name}
                  onChange={(e) => setCurrentBuilding({ ...currentBuilding, name: e.target.value })}
                  required
                  className="shadow-sm"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={currentBuilding.description}
                  onChange={(e) => setCurrentBuilding({ ...currentBuilding, description: e.target.value })}
                  className="shadow-sm"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Image URL (optional)</Form.Label>
                <Form.Control
                  type="text"
                  value={currentBuilding.imageUrl}
                  onChange={(e) => setCurrentBuilding({ ...currentBuilding, imageUrl: e.target.value })}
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

export default BuildingsPage;
