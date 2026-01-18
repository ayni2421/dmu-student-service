import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Container, Row, Col, Card, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaBell, FaCheckDouble, FaCheckCircle } from 'react-icons/fa';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await API.get('/notifications');
      setNotifications(response.data);
      setError(null);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch notifications. Please try again.');
      setLoading(false);
      console.error('Error fetching notifications:', err);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/mark-read`);
      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
      alert('Failed to mark notification as read.');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!window.confirm('Are you sure you want to mark all notifications as read?')) return;
    try {
      await API.put('/notifications/mark-read');
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      alert('Failed to mark all notifications as read.');
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading notifications...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="text-center shadow-sm">
          {error}
          <Button variant="link" onClick={fetchNotifications} className="alert-link">
            Retry
          </Button>
        </Alert>
      </Container>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;
  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const formatType = (type) => {
    if (!type) return 'General';
    return type
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary mb-0">Notifications ({unreadCount} unread)</h2>
        <Button
          variant="outline-secondary"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0}
          className="d-flex align-items-center gap-2"
        >
          <FaCheckDouble /> Mark All as Read
        </Button>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Your Notifications</Card.Header>
        <Card.Body>
          {notifications.length === 0 ? (
            <p className="text-center text-muted">No notifications to display.</p>
          ) : (
            <Row xs={1} className="g-4">
              {notifications.map((notification) => (
                <Col key={notification.id}>
                  <Card
                    className={`h-100 shadow-sm border-0 ${
                      notification.read ? 'bg-light' : 'bg-white'
                    }`}
                  >
                    <Card.Body className="d-flex align-items-start gap-3">
                      <div
                        className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                          notification.read ? 'bg-primary-subtle text-primary' : 'bg-primary text-white'
                        }`}
                        style={{ width: '52px', height: '52px' }}
                      >
                        {notification.read ? <FaCheckCircle size={22} /> : <FaBell size={22} />}
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex flex-wrap justify-content-between gap-2 align-items-start">
                          <div>
                            <Card.Title className={`mb-1 ${notification.read ? 'text-secondary' : 'text-primary-emphasis'}`}>
                              {notification.title || 'Notification'}
                            </Card.Title>
                            <small className="text-muted d-block mb-2">
                              {formatDate(notification.createdAt)}
                            </small>
                          </div>
                          <Badge bg="secondary" className="text-capitalize">
                            {formatType(notification.type)}
                          </Badge>
                        </div>
                        <Card.Text className={`mb-2 ${notification.read ? 'text-muted' : 'text-dark'}`}>
                          {notification.message}
                        </Card.Text>
                        {notification.link && (
                          <Button
                            as={Link}
                            to={notification.link}
                            variant="link"
                            size="sm"
                            className="ps-0"
                          >
                            Open details
                          </Button>
                        )}
                      </div>
                      {!notification.read && (
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleMarkAsRead(notification.id)}
                        >
                          Mark as Read
                        </Button>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default NotificationsPage;
