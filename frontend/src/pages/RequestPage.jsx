// frontend/src/pages/RequestPage.jsx
import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { Container, Row, Col, Card, Spinner, Alert, Badge } from "react-bootstrap";
import PaymentComponent from "../components/PaymentComponent";

// Helper function to construct file URL
const getFileUrl = (filePath) => {
  if (!filePath) return "#";
  if (filePath.startsWith("http")) return filePath;
  
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5003/api";
  // Remove /api from base URL if path already starts with /api
  const cleanBaseUrl = baseUrl.replace(/\/api$/, "");
  // Ensure path starts with /
  const cleanPath = filePath.startsWith("/") ? filePath : `/${filePath}`;
  
  return `${cleanBaseUrl}${cleanPath}`;
};

const statusVariant = (status) => {
  switch ((status || "").toLowerCase()) {
    case "pending":
      return "warning";
    case "in progress":
      return "info";
    case "approved":
    case "ready_for_pickup":
    case "completed":
      return "success";
    case "rejected":
      return "danger";
    default:
      return "secondary";
  }
};

export default function RequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [workflowStatus, setWorkflowStatus] = useState(null);

  const fetchRequest = useCallback(async () => {
    if (!id || isNaN(Number(id))) {
      setError("Invalid request ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Get user from localStorage to check role
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      // Staff roles that can manage requests (same as canManageRequests middleware)
      const staffRoles = ['superadmin', 'admin', 'registrar', 'department_head', 'student_affairs'];
      const isStaff = user?.role && staffRoles.includes(user.role);

      // Use appropriate endpoint based on user role
      const endpoint = isStaff 
        ? `/admin/requests/${id}` 
        : `/student/requests/${id}`;
      
      const response = await API.get(endpoint);
      setRequest(response.data);
      
      // Fetch workflow status if request has workflow
      if (response.data.workflow_roles && response.data.workflow_roles.length > 0) {
        try {
          const workflowResponse = await API.get(`/admin/requests/${id}/workflow-status`);
          setWorkflowStatus(workflowResponse.data);
        } catch (workflowError) {
          console.error("Failed to fetch workflow status:", workflowError);
          setWorkflowStatus(null);
        }
      }
    } catch (err) {
      console.error("Error fetching request:", err);
      setError(err.response?.data?.message || "Failed to load request details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const handlePaymentChange = () => {
    fetchRequest();
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p>Loading request details...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="text-center shadow-sm">
          {error}
        </Alert>
      </Container>
    );
  }

  if (!request) {
    return (
      <Container className="mt-5">
        <Alert variant="info" className="text-center shadow-sm">
          Request not found.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col md={8} lg={7}>
          <Card className="shadow-lg">
            <Card.Header as="h4" className="bg-primary text-white d-flex justify-content-between align-items-center">
              Request Details
              <Badge bg={statusVariant(request.status)} className="ms-2 fs-6">
                {request.status}
              </Badge>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <p><strong>Request Type:</strong> {request.RequestType?.name || request.custom_type_name || "N/A"}
                {request.custom_type_name && <Badge bg="info" className="ms-2">Custom</Badge>}
              </p>
                  <p><strong>Department:</strong> {request.Department?.name || "N/A"}</p>
                  <p><strong>Priority:</strong> 
                    <Badge bg={request.priority === "urgent" ? "danger" : request.priority === "normal" ? "warning" : "secondary"} className="ms-2">
                      {request.priority === "urgent" ? "Urgent" : request.priority === "normal" ? "Normal" : "Low"}
                    </Badge>
                  </p>
                  {request.phone && <p><strong>Contact Phone:</strong> {request.phone}</p>}
                  {request.pickup_id && (
                    <p><strong>Pickup ID:</strong> 
                      <Badge bg="success" className="ms-2 fs-6">{request.pickup_id}</Badge>
                    </p>
                  )}
                </Col>
                <Col md={6}>
                  <p><strong>Status:</strong> <Badge bg={statusVariant(request.status)}>{request.status}</Badge></p>
                  <p><strong>Submitted On:</strong> {new Date(request.createdAt).toLocaleString()}</p>
                  {request.updatedAt && request.updatedAt !== request.createdAt && (
                    <p><strong>Last Updated:</strong> {new Date(request.updatedAt).toLocaleString()}</p>
                  )}
                  {request.payment_status && request.payment_status !== 'not_required' && (
                    <p><strong>Payment Status:</strong> 
                      <Badge bg={request.payment_status === 'verified' ? 'success' : request.payment_status === 'failed' ? 'danger' : 'warning'} className="ms-2">
                        {request.payment_status}
                      </Badge>
                    </p>
                  )}
                </Col>
              </Row>
              
              <hr />
              
              {/* Multi-Role Workflow Status */}
              {workflowStatus && workflowStatus.hasWorkflow && (
                <div className="mb-4">
                  <h5 className="text-primary mb-3">🔄 Processing Workflow</h5>
                  <div className="bg-light p-3 rounded">
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-semibold">Progress:</span>
                        <span className="text-muted">
                          Step {workflowStatus.currentStep + 1} of {workflowStatus.roles.length}
                        </span>
                      </div>
                      <div className="progress mb-2">
                        <div 
                          className="progress-bar bg-info" 
                          style={{ width: `${((workflowStatus.currentStep + 1) / workflowStatus.roles.length) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <strong>Processing Steps:</strong>
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {workflowStatus.roles.map((role, index) => (
                          <Badge 
                            key={index}
                            bg={
                              index < workflowStatus.currentStep ? "success" : 
                              index === workflowStatus.currentStep ? "primary" : 
                              "secondary"
                            }
                            className="d-flex align-items-center gap-1"
                          >
                            {index < workflowStatus.currentStep && "✓ "}
                            {index === workflowStatus.currentStep && "👤 "}
                            {role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {workflowStatus.currentRole && !workflowStatus.completed && (
                      <div className="mb-3">
                        <strong>Currently with:</strong> 
                        <Badge bg="primary" className="ms-2">
                          {workflowStatus.currentRole.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      </div>
                    )}

                    {workflowStatus.completed && (
                      <div className="alert alert-success mb-0">
                        <strong>🎉 All processing steps completed!</strong> Your request is ready.
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <hr />
              
              <div className="mb-3">
                <strong>Description:</strong>
                <p className="mt-1">{request.description || "No description provided"}</p>
              </div>

              {request.request_data && Object.keys(request.request_data).length > 0 && (
                <div className="mb-3">
                  <strong>Request Details:</strong>
                  <div className="bg-light p-3 rounded mt-2">
                    {Object.entries(request.request_data).map(([key, value]) => (
                      <p key={key} className="mb-1">
                        <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong> {String(value)}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {request.attachments && Array.isArray(request.attachments) && request.attachments.length > 0 && (
                <div className="mb-3">
                  <strong>Attachments:</strong>
                  <ul className="list-unstyled mt-2">
                    {request.attachments.map((att, idx) => (
                      <li key={idx} className="mb-2">
                        <a
                          href={getFileUrl(att.path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary text-decoration-none"
                          download={att.originalName || att.filename}
                        >
                          📎 {att.originalName || att.filename}
                        </a>
                        <span className="text-muted small ms-2">({(att.size / 1024).toFixed(1)} KB)</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {request.notes && (
                <div className="mt-3 p-3 bg-info bg-opacity-10 rounded">
                  <strong>Admin Notes:</strong>
                  <p className="mb-0 mt-1">{request.notes}</p>
                </div>
              )}

              {request.payment_required && (
                <div className="mt-4">
                  <PaymentComponent request={request} onPaymentChange={handlePaymentChange} />
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
