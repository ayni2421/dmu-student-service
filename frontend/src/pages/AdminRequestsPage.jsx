import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  InputGroup,
  Modal,
  Row,
  Spinner,
  Table,
} from "react-bootstrap";
import { FaFilter, FaSearch, FaUserCheck, FaPhone, FaDownload, FaFile } from "react-icons/fa";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";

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

const STATUS_OPTIONS = ["pending", "in_progress", "approved", "rejected", "ready_for_pickup", "completed"];

const paymentStatusVariant = (status) => {
  switch ((status || "").toLowerCase()) {
    case "paid":
    case "verified":
    case "completed":
      return "success";
    case "pending":
    case "processing":
      return "warning";
    case "failed":
      return "danger";
    default:
      return "secondary";
  }
};

const statusVariant = (status) => {
  switch ((status || "").toLowerCase()) {
    case "pending":
      return "warning";
    case "in_progress":
      return "info";
    case "approved":
      return "success";
    case "ready_for_pickup":
    case "ready for pickup":
      return "primary"; // A new variant for 'ready_for_pickup'
    case "completed":
      return "success";
    case "rejected":
      return "danger";
    default:
      return "secondary";
  }
};

const formatStatusLabel = (status) => {
  const safeStatus = (status || "").toString().toLowerCase();
  return safeStatus
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const normalizeAttachments = (attachments) => {
  if (!attachments) return [];

  // If it's already an array, return it
  if (Array.isArray(attachments)) {
    return attachments;
  }

  // If it's a string, try to parse it
  if (typeof attachments === "string") {
    try {
      const parsed = JSON.parse(attachments);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn("Failed to parse attachments JSON:", error);
      return [];
    }
  }

  return [];
};

const formatDetailValue = (value) => {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return value;
};

const deriveRequestDetails = (request) => {
  if (!request?.request_data || typeof request.request_data !== "object") return [];

  const data = request.request_data;
  const typeName = (request.RequestType?.name || request.custom_type_name || "").toLowerCase();
  const details = [];
  const pushDetail = (label, value) => {
    const formatted = formatDetailValue(value);
    if (formatted !== null) {
      details.push({ label, value: formatted });
    }
  };

  if (typeName.includes("transcript")) {
    pushDetail("Number of copies", data.numCopies);
    pushDetail("Delivery method", data.deliveryMethod && formatStatusLabel(data.deliveryMethod));
    pushDetail("Recipient email", data.recipientEmail);
    pushDetail("Recipient address", data.recipientAddress);
    pushDetail("Recipient/institution", data.contactPerson);
    pushDetail("Purpose", data.transcriptPurpose && formatStatusLabel(data.transcriptPurpose));
    pushDetail("Need by", data.needByDate);
    pushDetail("Official seal needed", data.includeSeal);
  } else if (typeName.includes("grade")) {
    pushDetail("Semester", data.gradeSemester && formatStatusLabel(data.gradeSemester));
    pushDetail("Academic year", data.gradeYear);
    pushDetail("Delivery preference", data.gradeDelivery && formatStatusLabel(data.gradeDelivery));
    pushDetail("Specific courses", data.coursesNeeded);
    pushDetail("Official stamp needed", data.needsStamp);
  } else if (typeName.includes("id") || typeName.includes("card")) {
    pushDetail("Reason", data.reason && formatStatusLabel(data.reason));
    pushDetail("Police report #", data.policeReport);
    pushDetail("Current ID number", data.oldIdNumber);
    pushDetail("Preferred pickup date", data.preferredPickupDate);
    pushDetail("Temp pass requested", data.needTempPass);
  }

  // If no targeted fields matched, fall back to generic key/value display
  if (details.length === 0) {
    Object.entries(data).forEach(([key, value]) => pushDetail(formatStatusLabel(key), value));
  }

  return details;
};

export default function AdminRequestsPage() {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formValues, setFormValues] = useState({
    status: "",
    notes: "",
    assigned_to: "",
    payment_required: false,
    fee_amount: "",
    payment_instructions: "",
    verificationNotes: "",
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [workflowStatus, setWorkflowStatus] = useState(null);
  const [advancingWorkflow, setAdvancingWorkflow] = useState(false);

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/admin/requests");
      const requestData = Array.isArray(res.data) ? res.data : res.data.requests || [];

      // Debug: Check what we received
      console.log("=== FRONTEND REQUESTS DEBUG ===");
      requestData.forEach((req, index) => {
        console.log(`Request ${index + 1} (ID: ${req.id}):`);
        console.log(`  Raw attachments:`, req.attachments);
        console.log(`  Attachments type:`, typeof req.attachments);
        const normalized = normalizeAttachments(req.attachments);
        console.log(`  Normalized attachments:`, normalized);
        console.log(`  Normalized length:`, normalized.length);
        console.log('---');
      });

      setRequests(requestData);
    } catch (err) {
      console.error("Failed to load admin requests", err);
      setError("Unable to load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (request) => {
    setSelectedRequest(request);
    setModalError("");
    setFormValues({
      status: (request.status || "pending").toLowerCase(),
      notes: request.notes || "",
      assigned_to: request.assigned_to || "",
      payment_required: request.payment_required || false,
      fee_amount: request.fee_amount || "",
      payment_instructions: request.payment_instructions || "",
    });
    setShowModal(true);
    
    // Fetch workflow status if request has workflow
    if (request.workflow_roles && request.workflow_roles.length > 0) {
      fetchWorkflowStatus(request.id);
    } else {
      setWorkflowStatus(null);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRequest(null);
    setSaving(false);
    setModalError("");
    setWorkflowStatus(null);
    setAdvancingWorkflow(false);
  };

  const handleChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleAssignToMe = () => {
    if (user?.id) {
      setFormValues((prev) => ({ ...prev, assigned_to: user.id }));
    }
  };

  // Fetch workflow status
  const fetchWorkflowStatus = async (requestId) => {
    try {
      const response = await API.get(`/admin/requests/${requestId}/workflow-status`);
      setWorkflowStatus(response.data);
    } catch (error) {
      console.error("Failed to fetch workflow status:", error);
      setWorkflowStatus(null);
    }
  };

  // Advance workflow to next role
  const handleAdvanceWorkflow = async () => {
    if (!selectedRequest) return;
    
    setAdvancingWorkflow(true);
    setModalError("");
    
    try {
      const response = await API.post(`/admin/requests/${selectedRequest.id}/advance-workflow`);
      
      if (response.data.success) {
        // Update the request in the list
        setRequests(requests.map(req => 
          req.id === selectedRequest.id 
            ? { ...req, ...response.data.request }
            : req
        ));
        
        // Refresh workflow status
        await fetchWorkflowStatus(selectedRequest.id);
        
        // Refresh requests list
        fetchRequests();
        
        alert(`Workflow advanced successfully! ${response.data.completed ? 'Workflow completed.' : `Next role: ${response.data.nextRole}`}`);
      }
    } catch (err) {
      console.error("Workflow advancement error:", err);
      setModalError(err.response?.data?.message || "Failed to advance workflow");
    } finally {
      setAdvancingWorkflow(false);
    }
  };

  // Finance Officer Payment Verification Handler
  const handlePaymentVerification = async (paymentVerified) => {
    if (!selectedRequest) return;
    
    setSaving(true);
    setModalError("");
    
    try {
      const response = await API.put(`/admin/requests/${selectedRequest.id}/verify-payment`, {
        paymentVerified,
        verificationNotes: formValues.verificationNotes
      });

      if (response.data.success) {
        // Update the request in the list
        setRequests(requests.map(req => 
          req.id === selectedRequest.id 
            ? { ...req, payment_status: paymentVerified ? 'verified' : 'failed', pickup_id: response.data.pickupId }
            : req
        ));
        
        // Close modal and refresh
        closeModal();
        fetchRequests();
        
        alert(paymentVerified 
          ? `Payment verified successfully! Pickup ID: ${response.data.pickupId}` 
          : 'Payment verification failed'
        );
      }
    } catch (err) {
      console.error("Payment verification error:", err);
      setModalError(err.response?.data?.message || "Failed to verify payment");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setSaving(true);
    setModalError("");

    if (formValues.payment_required) {
      const amountNumber = Number(formValues.fee_amount);
      if (!formValues.fee_amount || Number.isNaN(amountNumber) || amountNumber <= 0) {
        setModalError("Fee amount is required and must be greater than 0 when payment is mandatory.");
        setSaving(false);
        return;
      }
    }

    // Build payload with proper null handling
    const payload = {
      status: formValues.status,
      notes: formValues.notes || "",
      payment_required: formValues.payment_required,
    };

    // Handle assigned_to - only include if it has a valid value
    if (formValues.assigned_to && formValues.assigned_to.toString().trim() && formValues.assigned_to !== "null") {
      payload.assigned_to = Number(formValues.assigned_to);
    } else {
      payload.assigned_to = null;
    }

    // Handle payment fields
    if (formValues.payment_required) {
      payload.fee_amount = Number(formValues.fee_amount);
      payload.payment_instructions = formValues.payment_instructions?.trim() || "";
    } else {
      // When payment is not required, explicitly set these to null
      payload.fee_amount = null;
      payload.payment_instructions = null;
    }

    try {
      const res = await API.put(`/admin/requests/${selectedRequest.id}`, payload);
      const updatedRequest = res.data;

      setRequests((prev) =>
        prev.map((req) => (req.id === updatedRequest.id ? updatedRequest : req))
      );

      closeModal();
    } catch (err) {
      console.error("Failed to update request", err);
      
      // Handle validation errors specifically
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        const errorMessages = err.response.data.errors.map(error => 
          `${error.param || 'Field'}: ${error.msg}`
        ).join(', ');
        setModalError(`Validation failed: ${errorMessages}`);
      } else {
        setModalError(err.response?.data?.message || "Could not update the request. Please try again.");
      }
      setSaving(false);
    }
  };

  const filteredRequests = useMemo(() => {
    return requests
      .filter((req) => {
        const requestStatus = (req.status || "").toLowerCase();
        if (statusFilter !== "all" && requestStatus !== statusFilter) {
          return false;
        }
        if (!search) return true;
        const haystack = [
          req.description,
          req.status,
          req.notes,
          req.User?.name,
          req.User?.email,
          req.RequestType?.name,
          req.Department?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(search.toLowerCase());
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [requests, statusFilter, search]);

  const totals = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => (r.status || "").toLowerCase() === "pending").length;
    const inProgress = requests.filter((r) => {
      const status = (r.status || "").toLowerCase();
      return ["in_progress", "in progress"].includes(status);
    }).length;
    const completed = requests.filter((r) => {
      const status = (r.status || "").toLowerCase();
      return ["ready_for_pickup", "ready for pickup", "completed"].includes(status);
    }).length;
    return { total, pending, inProgress, completed };
  }, [requests]);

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
          <Button variant="outline-light" onClick={fetchRequests}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 text-primary">Request Management</h2>
        <Button variant="outline-primary" onClick={fetchRequests} className="d-flex align-items-center gap-2">
          <FaSearch /> Refresh
        </Button>
      </div>

      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="shadow-sm h-100 bg-primary text-white text-center">
            <Card.Body>
              <Card.Title>Total Requests</Card.Title>
              <Card.Text className="display-4 fw-bold">{totals.total}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm h-100 bg-warning text-dark text-center">
            <Card.Body>
              <Card.Title>Pending</Card.Title>
              <Card.Text className="display-4 fw-bold">{totals.pending}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm h-100 bg-info text-white text-center">
            <Card.Body>
              <Card.Title>In Progress</Card.Title>
              <Card.Text className="display-4 fw-bold">{totals.inProgress}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm h-100 bg-success text-white text-center">
            <Card.Body>
              <Card.Title>Ready / Completed</Card.Title>
              <Card.Text className="display-4 fw-bold">{totals.completed}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Filter and Search Requests</Card.Header>
        <Card.Body>
          <Row className="g-3 align-items-center">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text><FaSearch /></InputGroup.Text>
                <Form.Control
                  placeholder="Search by student, request type, department, status or notes"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <InputGroup>
                <InputGroup.Text><FaFilter /></InputGroup.Text>
                <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All statuses</option>
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {formatStatusLabel(status)}
                    </option>
                  ))}
                </Form.Select>
              </InputGroup>
            </Col>
            <Col md={3} className="text-md-end">
              <span className="text-muted">
                Showing <strong>{filteredRequests.length}</strong> of {requests.length} requests
              </span>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">All Requests</Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table hover bordered size="sm" className="text-center">
              <thead className="table-primary text-white">
                <tr>
                  <th>Student</th>
                  <th>Type &amp; Department</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Workflow</th>
                  <th>Assigned</th>
                  <th>Payment</th>
                  <th>Created</th>
                  <th>Attachments</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-4 text-muted">
                      No requests match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => {
                    const priorityVariant = req.priority === "urgent" ? "danger" : req.priority === "normal" ? "warning" : "secondary";
                    const attachments = normalizeAttachments(req.attachments);
                    return (
                      <tr key={req.id}>
                        <td>
                          <div className="fw-semibold text-primary">{req.User?.name || "Unknown"}</div>
                          <div className="text-muted small">{req.User?.email}</div>
                          {req.phone && <div className="text-muted small"><FaPhone className="me-1" />{req.phone}</div>}
                        </td>
                        <td>
                          <div className="fw-semibold">{req.RequestType?.name || req.custom_type_name || "—"}</div>
                          <div className="text-muted small">{req.Department?.name || "—"}</div>
                          {req.custom_type_name && (
                            <Badge bg="info" className="mt-1">Custom</Badge>
                          )}
                        </td>
                        <td>
                          <Badge bg={priorityVariant}>
                            {req.priority === "urgent" ? "Urgent" : req.priority === "normal" ? "Normal" : "Low"}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={statusVariant(req.status)}>{formatStatusLabel(req.status || "pending")}</Badge>
                        </td>
                        <td>
                          {req.workflow_roles && req.workflow_roles.length > 0 ? (
                            <div className="small">
                              <div className="text-muted">
                                Step {(req.current_workflow_step || 0) + 1} of {req.workflow_roles.length}
                              </div>
                              <div className="progress" style={{ height: '4px' }}>
                                <div 
                                  className="progress-bar bg-info" 
                                  style={{ width: `${(((req.current_workflow_step || 0) + 1) / req.workflow_roles.length) * 100}%` }}
                                ></div>
                              </div>
                              <div className="text-primary small mt-1">
                                {req.workflow_completed ? "✅ Complete" : 
                                 req.workflow_roles[req.current_workflow_step || 0]?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted small">Single Role</span>
                          )}
                        </td>
                        <td>
                          {req.assigned_to ? (
                            <span className="badge bg-secondary">User #{req.assigned_to}</span>
                          ) : (
                            <span className="text-muted small">Unassigned</span>
                          )}
                        </td>
                        <td>
                          {req.payment_required ? (
                            <>
                              <Badge bg={paymentStatusVariant(req.payment_status)}>
                                {(req.payment_status || "pending").toUpperCase()}
                              </Badge>
                              <div className="text-muted small mt-1">
                                {req.fee_amount ? `${req.fee_amount} ETB` : "Amount pending"}
                              </div>
                            </>
                          ) : (
                            <span className="text-muted small">Not required</span>
                          )}
                        </td>
                        <td>
                          <div>{new Date(req.createdAt).toLocaleDateString()}</div>
                          <div className="text-muted small">
                            {new Date(req.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td>
                          {attachments.length > 0 ? (
                            <div className="small">
                              {attachments.map((att, idx) => (
                                <a
                                  key={idx}
                                  href={getFileUrl(att.path)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="d-block text-primary text-decoration-none mb-1"
                                  download={att.originalName || att.filename}
                                >
                                  <FaFile className="me-1" />
                                  {att.originalName || att.filename}
                                  {att.size && (
                                    <span className="text-muted ms-1">
                                      ({(att.size / 1024).toFixed(1)} KB)
                                    </span>
                                  )}
                                </a>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted small">None</span>
                          )}
                        </td>
                        <td className="text-end">
                        <Button variant="outline-primary" onClick={() => openModal(req)}>
                          {user?.role === 'superadmin' ? 'Manage/Share' : 'Manage'}
                        </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={closeModal} centered dialogClassName="modal-dialog-scrollable shadow-lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            {user?.role === 'superadmin' ? 'Manage Request & Work Sharing' : 'Update Request'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRequest && (
            <>
              <div className="small text-muted mb-3 border-bottom pb-2">
                <p><strong>Student:</strong> <span className="fw-semibold text-primary">{selectedRequest.User?.name}</span> ({selectedRequest.User?.email})</p>
                <p><strong>Type:</strong> <span className="fw-semibold">{selectedRequest.RequestType?.name || selectedRequest.custom_type_name || "—"}</span>
                  {selectedRequest.custom_type_name && <Badge bg="info" className="ms-2">Custom Type</Badge>}
                </p>
                <p><strong>Department:</strong> <span className="fw-semibold">{selectedRequest.Department?.name || "—"}</span></p>
                {selectedRequest.phone && <p><strong>Phone:</strong> <span className="fw-semibold">{selectedRequest.phone}</span></p>}
                <p><strong>Priority:</strong> <Badge bg={selectedRequest.priority === "urgent" ? "danger" : selectedRequest.priority === "normal" ? "warning" : "secondary"}>
                  {selectedRequest.priority === "urgent" ? "Urgent" : selectedRequest.priority === "normal" ? "Normal" : "Low"}
                </Badge></p>
                {(() => {
                  const modalAttachments = normalizeAttachments(selectedRequest.attachments);
                  if (modalAttachments.length === 0) return null;
                  return (
                    <div className="mt-3">
                      <strong>Attachments ({modalAttachments.length}):</strong>
                      <div className="mt-2">
                        {modalAttachments.map((att, idx) => (
                        <div key={idx} className="d-flex align-items-center justify-content-between p-2 mb-2 border rounded">
                          <div className="d-flex align-items-center">
                            <FaFile className="text-primary me-2" />
                            <div>
                              <a
                                href={getFileUrl(att.path)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary text-decoration-none fw-semibold"
                              >
                                {att.originalName || att.filename}
                              </a>
                              {att.size && (
                                <div className="text-muted small">
                                  {(att.size / 1024).toFixed(1)} KB
                                  {att.mimetype && ` • ${att.mimetype.split('/')[1]?.toUpperCase() || 'File'}`}
                                </div>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            href={getFileUrl(att.path)}
                            download={att.originalName || att.filename}
                            as="a"
                          >
                            <FaDownload className="me-1" />
                            Download
                          </Button>
                        </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                {selectedRequest.request_data && Object.keys(selectedRequest.request_data).length > 0 && (() => {
                  const friendlyDetails = deriveRequestDetails(selectedRequest);
                  return (
                    <div className="mt-2">
                      <strong>Request Details:</strong>
                      {friendlyDetails.length > 0 ? (
                        <div className="bg-light p-2 rounded small mt-1">
                          {friendlyDetails.map((detail) => (
                            <div key={`${detail.label}-${detail.value}`} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                              <span className="text-muted">{detail.label}</span>
                              <span className="fw-semibold text-end">{detail.value}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <pre className="bg-light p-2 rounded small mt-1" style={{ fontSize: "0.85rem" }}>
                          {JSON.stringify(selectedRequest.request_data, null, 2)}
                        </pre>
                      )}
                    </div>
                  );
                })()}
                {selectedRequest.description && (
                  <div className="mt-2">
                    <strong>Description:</strong>
                    <p className="mt-1">{selectedRequest.description}</p>
                  </div>
                )}
              </div>
              {selectedRequest.student_snapshot && Object.keys(selectedRequest.student_snapshot).length > 0 && (
                <Card className="bg-light border-0 shadow-sm mb-3">
                  <Card.Body>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                      <div>
                        <div className="text-muted small">Student ID</div>
                        <div className="fw-semibold">{selectedRequest.student_snapshot.studentId || "N/A"}</div>
                      </div>
                      <div>
                        <div className="text-muted small">Program</div>
                        <div className="fw-semibold">{selectedRequest.student_snapshot.program || selectedRequest.student_snapshot.department || "N/A"}</div>
                      </div>
                      <div>
                        <div className="text-muted small">CGPA</div>
                        <Badge bg="success">{selectedRequest.student_snapshot.cgpa ?? "—"}</Badge>
                      </div>
                      <div>
                        <div className="text-muted small">Status</div>
                        <div className="fw-semibold">{selectedRequest.student_snapshot.academicStatus || "N/A"}</div>
                      </div>
                    </div>
                    {selectedRequest.student_snapshot.advisorName && (
                      <div className="text-muted small mt-2">
                        Advisor: {selectedRequest.student_snapshot.advisorName}
                      </div>
                    )}
                  </Card.Body>
                </Card>
              )}

              {/* Multi-Role Workflow Status */}
              {workflowStatus && workflowStatus.hasWorkflow && (
                <Card className="bg-info bg-opacity-10 border-info shadow-sm mb-3">
                  <Card.Header className="bg-info text-white">
                    <h6 className="mb-0">🔄 Multi-Role Workflow Progress</h6>
                  </Card.Header>
                  <Card.Body>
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
                      <strong>Workflow Roles:</strong>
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

                    {workflowStatus.currentRole && (
                      <div className="mb-3">
                        <strong>Current Role:</strong> 
                        <Badge bg="primary" className="ms-2">
                          {workflowStatus.currentRole.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      </div>
                    )}

                    {workflowStatus.nextRole && (
                      <div className="mb-3">
                        <strong>Next Role:</strong> 
                        <Badge bg="secondary" className="ms-2">
                          {workflowStatus.nextRole.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      </div>
                    )}

                    {workflowStatus.history && workflowStatus.history.length > 0 && (
                      <div className="mb-3">
                        <strong>Workflow History:</strong>
                        <div className="mt-2">
                          {workflowStatus.history.map((entry, index) => (
                            <div key={index} className="small text-muted mb-1">
                              ✓ {entry.role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} 
                              completed on {new Date(entry.completedAt).toLocaleDateString()}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!workflowStatus.completed && workflowStatus.currentRole && (
                      <div className="d-flex gap-2">
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={handleAdvanceWorkflow}
                          disabled={advancingWorkflow}
                        >
                          {advancingWorkflow ? "Advancing..." : "✅ Complete & Advance to Next Role"}
                        </Button>
                      </div>
                    )}

                    {workflowStatus.completed && (
                      <Alert variant="success" className="mb-0">
                        <strong>🎉 Workflow Completed!</strong> All roles have processed this request.
                      </Alert>
                    )}
                  </Card.Body>
                </Card>
              )}
              <Form onSubmit={handleSubmit}>
                {modalError && (
                  <Alert variant="danger">
                    {modalError}
                  </Alert>
                )}
                
                {/* Superadmin gets full access with work sharing, others get standard access */}
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={formValues.status}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="shadow-sm"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {formatStatusLabel(status)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>
                    {user?.role === 'superadmin' ? 'Work Distribution & Assignment' : 'Assign to (user id)'}
                  </Form.Label>
                  <InputGroup className="shadow-sm">
                    <Form.Control
                      value={formValues.assigned_to ?? ""}
                      onChange={(e) => handleChange("assigned_to", e.target.value)}
                      placeholder={user?.role === 'superadmin' ? "Enter user ID for work sharing" : "Enter user ID or leave blank"}
                    />
                    <Button variant="outline-secondary" onClick={handleAssignToMe}>
                      <FaUserCheck className="me-1" />
                      Assign to me
                    </Button>
                  </InputGroup>
                  <Form.Text className="text-muted">
                    {user?.role === 'superadmin' 
                      ? "As superadmin, you can distribute work to any staff member or handle it yourself."
                      : "You can assign the request to another staff member by entering their user ID."
                    }
                  </Form.Text>
                </Form.Group>

                {/* Notes section - different labels based on role */}
                <Form.Group className="mb-3">
                  <Form.Label>
                    {user?.role === 'superadmin' ? 'Work Instructions & Notes' : 'Notes'}
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={formValues.notes}
                    onChange={(e) => handleChange("notes", e.target.value)}
                    placeholder={
                      user?.role === 'superadmin' ? "Add work distribution instructions or processing notes..." :
                      "Add context or next steps..."
                    }
                    className="shadow-sm"
                  />
                </Form.Group>

                {/* Payment management - all staff can manage payments */}
                <hr className="my-4" />
                <h6 className="mb-3">💳 Payment Information</h6>
                
                {/* Finance Officer Payment Verification Section */}
                {user?.role === 'finance_officer' && selectedRequest?.payment_required && selectedRequest?.payment_status === 'pending' && (
                  <div className="mb-4 p-3 border rounded bg-light">
                    <h6 className="text-primary mb-3">🏦 Finance Officer Payment Verification</h6>
                    <div className="mb-3">
                      <strong>Payment Amount:</strong> {selectedRequest.fee_amount} ETB
                    </div>
                    <div className="mb-3">
                      <strong>Student:</strong> {selectedRequest.User?.name}
                    </div>
                    <div className="d-flex gap-2 mb-3">
                      <button
                        type="button"
                        className="btn btn-success"
                        onClick={() => handlePaymentVerification(true)}
                      >
                        ✅ Verify Payment
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handlePaymentVerification(false)}
                      >
                        ❌ Reject Payment
                      </button>
                    </div>
                    <Form.Group>
                      <Form.Label>Verification Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder="Add verification notes (optional)..."
                        value={formValues.verificationNotes || ''}
                        onChange={(e) => handleChange("verificationNotes", e.target.value)}
                      />
                    </Form.Group>
                  </div>
                )}

                {/* Regular Payment Management for other roles */}
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="payment_required"
                    label="This request requires payment"
                    checked={formValues.payment_required}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFormValues({
                        ...formValues,
                        payment_required: checked,
                        fee_amount: checked ? formValues.fee_amount : "",
                        payment_instructions: checked ? formValues.payment_instructions : "",
                      });
                    }}
                  />
                </Form.Group>

                {formValues.payment_required && (
                  <Form.Group className="mb-3">
                    <Form.Label>Fee Amount (CBE Birr)</Form.Label>
                    <InputGroup className="shadow-sm">
                      <InputGroup.Text>ETB</InputGroup.Text>
                      <Form.Control
                        type="number"
                        step="0.01"
                        min="0"
                        value={formValues.fee_amount}
                        onChange={(e) => handleChange("fee_amount", e.target.value)}
                        placeholder="Enter amount in Birr"
                        required={formValues.payment_required}
                      />
                    </InputGroup>
                    <Form.Text className="text-muted">
                      Enter the payment amount required for this request in CBE Birr.
                    </Form.Text>
                  </Form.Group>
                )}

                {formValues.payment_required && (
                  <Form.Group className="mb-3">
                    <Form.Label>Registrar Payment Instructions</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={formValues.payment_instructions}
                      onChange={(e) => handleChange("payment_instructions", e.target.value)}
                      placeholder="Include bank account, payment deadline, or pickup instructions..."
                    />
                    <Form.Text className="text-muted">
                      These instructions appear inside the student's payment box to guide them.
                    </Form.Text>
                  </Form.Group>
                )}

                {selectedRequest.payment_required && (
                  <Alert variant="info" className="mb-3">
                    <strong>Current Payment Status:</strong>{" "}
                    <Badge bg={
                      selectedRequest.payment_status === "paid" || selectedRequest.payment_status === "verified" || selectedRequest.payment_status === "completed"
                        ? "success"
                        : selectedRequest.payment_status === "pending"
                        ? "warning"
                        : "secondary"
                    }>
                      {selectedRequest.payment_status?.toUpperCase() || "NOT REQUIRED"}
                    </Badge>
                    {selectedRequest.fee_amount && (
                      <>
                        <br />
                        <strong>Amount:</strong> {selectedRequest.fee_amount} ETB
                      </>
                    )}
                    {selectedRequest.payment_instructions && (
                      <>
                        <br />
                        <strong>Registrar Instructions:</strong> {selectedRequest.payment_instructions}
                      </>
                    )}
                  </Alert>
                )}

                <div className="d-flex justify-content-end gap-2">
                  <Button variant="secondary" onClick={closeModal} disabled={saving}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </Form>
            </>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

