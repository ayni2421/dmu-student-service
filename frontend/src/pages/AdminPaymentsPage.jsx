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
import { FaFilter, FaSearch, FaDownload, FaCheck, FaTimes, FaEye, FaFile } from "react-icons/fa";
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

const PAYMENT_METHODS = ["credit_card", "mobile_money", "bank_transfer", "cash", "other"];

const paymentStatusVariant = (status) => {
  switch ((status || "").toLowerCase()) {
    case "completed":
    case "paid":
    case "verified":
      return "success";
    case "processing":
    case "pending":
      return "warning";
    case "failed":
      return "danger";
    default:
      return "secondary";
  }
};

const formatPaymentMethod = (method) => {
  return method?.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase()) || "Unknown";
};

export default function AdminPaymentsPage() {
  const { user } = useContext(AuthContext);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyNotes, setVerifyNotes] = useState("");
  const [transactionId, setTransactionId] = useState("");

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/admin/payments");
      setPayments(res.data || []);
    } catch (err) {
      console.error("Failed to load payments", err);
      setError("Unable to load payments. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (payment) => {
    setSelectedPayment(payment);
    setVerifyNotes("");
    setTransactionId("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPayment(null);
    setVerifying(false);
  };

  const handleVerify = async (verified) => {
    if (!selectedPayment) return;

    setVerifying(true);
    try {
      const res = await API.post(`/payments/verify/${selectedPayment.id}`, {
        verified,
        notes: verifyNotes,
        transaction_id: transactionId,
      });

      // Update the payment in the local state
      setPayments((prev) =>
        prev.map((p) => (p.id === selectedPayment.id ? res.data.payment : p))
      );

      closeModal();
    } catch (err) {
      console.error("Failed to verify payment", err);
      alert("Failed to verify payment. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const filteredPayments = useMemo(() => {
    return payments
      .filter((payment) => {
        const statusMatch = statusFilter === "all" || payment.payment_status === statusFilter;
        const methodMatch = methodFilter === "all" || payment.payment_method === methodFilter;

        if (!search) return statusMatch && methodMatch;

        const haystack = [
          payment.User?.name,
          payment.User?.email,
          payment.Request?.description,
          payment.Request?.RequestType?.name,
          payment.payment_reference,
          payment.payment_method,
          payment.payment_status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return statusMatch && methodMatch && haystack.includes(search.toLowerCase());
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [payments, statusFilter, methodFilter, search]);

  const totals = useMemo(() => {
    const total = payments.length;
    const pending = payments.filter((p) => p.payment_status === "pending" || p.payment_status === "processing").length;
    const completed = payments.filter((p) => p.payment_status === "completed" || p.payment_status === "verified").length;
    const failed = payments.filter((p) => p.payment_status === "failed").length;

    return { total, pending, completed, failed };
  }, [payments]);

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <Spinner animation="border" />
        <p className="mt-2">Loading payments...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <Alert variant="danger" className="d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <Button variant="outline-light" size="sm" onClick={fetchPayments}>
            Retry
          </Button>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 text-primary">Payment Management</h2>
        <Button variant="outline-primary" onClick={fetchPayments} className="d-flex align-items-center gap-2">
          <FaSearch /> Refresh
        </Button>
      </div>

      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="shadow-sm h-100 bg-primary text-white text-center">
            <Card.Body>
              <Card.Title>Total Payments</Card.Title>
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
          <Card className="shadow-sm h-100 bg-success text-white text-center">
            <Card.Body>
              <Card.Title>Completed</Card.Title>
              <Card.Text className="display-4 fw-bold">{totals.completed}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm h-100 bg-danger text-white text-center">
            <Card.Body>
              <Card.Title>Failed</Card.Title>
              <Card.Text className="display-4 fw-bold">{totals.failed}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">Filter and Search Payments</Card.Header>
        <Card.Body>
          <Row className="g-3 align-items-center">
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text><FaSearch /></InputGroup.Text>
                <Form.Control
                  placeholder="Search by student, request, or reference"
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
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="verified">Verified</option>
                  <option value="failed">Failed</option>
                </Form.Select>
              </InputGroup>
            </Col>
            <Col md={3}>
              <InputGroup>
                <InputGroup.Text><FaFilter /></InputGroup.Text>
                <Form.Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
                  <option value="all">All methods</option>
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {formatPaymentMethod(method)}
                    </option>
                  ))}
                </Form.Select>
              </InputGroup>
            </Col>
            <Col md={2} className="text-md-end">
              <span className="text-muted">
                Showing <strong>{filteredPayments.length}</strong> of {payments.length} payments
              </span>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="shadow-sm mb-4">
        <Card.Header as="h5" className="bg-light text-dark">All Payments</Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table hover bordered size="sm" className="text-center">
              <thead className="table-primary text-white">
                <tr>
                  <th>Student</th>
                  <th>Request</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Proof</th>
                  <th>Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-muted">
                      No payments match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <div className="fw-semibold text-primary">{payment.User?.name || "Unknown"}</div>
                        <div className="text-muted small">{payment.User?.email}</div>
                      </td>
                      <td>
                        <div className="fw-semibold">
                          {payment.Request?.RequestType?.name || payment.Request?.custom_type_name || "—"}
                        </div>
                        <div className="text-muted small">
                          {payment.Request?.description?.substring(0, 50)}
                          {payment.Request?.description?.length > 50 ? "..." : ""}
                        </div>
                      </td>
                      <td>
                        <div className="fw-semibold">{payment.amount} ETB</div>
                        <div className="text-muted small">{payment.payment_reference}</div>
                      </td>
                      <td>
                        <Badge bg="info">{formatPaymentMethod(payment.payment_method)}</Badge>
                      </td>
                      <td>
                        <Badge bg={paymentStatusVariant(payment.payment_status)}>
                          {payment.payment_status?.toUpperCase()}
                        </Badge>
                      </td>
                      <td>
                        {payment.payment_proof ? (
                          <div className="small">
                            <a
                              href={getFileUrl(payment.payment_proof.path)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="d-block text-primary text-decoration-none mb-1"
                              download={payment.payment_proof.originalName || payment.payment_proof.filename}
                            >
                              <FaFile className="me-1" />
                              {payment.payment_proof.originalName || payment.payment_proof.filename}
                            </a>
                            {payment.payment_proof.size && (
                              <div className="text-muted small">
                                ({(payment.payment_proof.size / 1024).toFixed(1)} KB)
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted small">No proof uploaded</span>
                        )}
                      </td>
                      <td>
                        <div>{new Date(payment.createdAt).toLocaleDateString()}</div>
                        <div className="text-muted small">
                          {new Date(payment.createdAt).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="text-end">
                        <div className="d-flex gap-1 justify-content-end">
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => openModal(payment)}
                            title="Review Payment"
                          >
                            <FaEye />
                          </Button>
                          {["pending", "processing"].includes(payment.payment_status) && (
                            <>
                              <Button
                                variant="outline-success"
                                size="sm"
                                onClick={() => handleVerify(true)}
                                disabled={verifying}
                                title="Approve Payment"
                              >
                                <FaCheck />
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleVerify(false)}
                                disabled={verifying}
                                title="Reject Payment"
                              >
                                <FaTimes />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={closeModal} centered size="lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Review Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPayment && (
            <>
              <Row className="mb-3">
                <Col md={6}>
                  <h6>Student Information</h6>
                  <p><strong>Name:</strong> {selectedPayment.User?.name}</p>
                  <p><strong>Email:</strong> {selectedPayment.User?.email}</p>
                </Col>
                <Col md={6}>
                  <h6>Payment Details</h6>
                  <p><strong>Amount:</strong> {selectedPayment.amount} ETB</p>
                  <p><strong>Method:</strong> {formatPaymentMethod(selectedPayment.payment_method)}</p>
                  <p><strong>Reference:</strong> {selectedPayment.payment_reference}</p>
                  <p><strong>Status:</strong>
                    <Badge bg={paymentStatusVariant(selectedPayment.payment_status)} className="ms-2">
                      {selectedPayment.payment_status?.toUpperCase()}
                    </Badge>
                  </p>
                </Col>
              </Row>

              <div className="mb-3">
                <h6>Related Request</h6>
                <p><strong>Type:</strong> {selectedPayment.Request?.RequestType?.name || selectedPayment.Request?.custom_type_name}</p>
                <p><strong>Description:</strong> {selectedPayment.Request?.description}</p>
              </div>

              {selectedPayment.payment_proof && (
                <div className="mb-3">
                  <h6>Payment Proof</h6>
                  <Card className="border">
                    <Card.Body className="d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center">
                        <FaFile className="text-primary me-2" size={24} />
                        <div>
                          <div className="fw-semibold">
                            {selectedPayment.payment_proof.originalName || selectedPayment.payment_proof.filename}
                          </div>
                          <div className="text-muted small">
                            {(selectedPayment.payment_proof.size / 1024).toFixed(1)} KB •
                            {selectedPayment.payment_proof.mimetype?.split('/')[1]?.toUpperCase() || 'File'}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        href={getFileUrl(selectedPayment.payment_proof.path)}
                        download={selectedPayment.payment_proof.originalName || selectedPayment.payment_proof.filename}
                        as="a"
                      >
                        <FaDownload className="me-1" />
                        Download
                      </Button>
                    </Card.Body>
                  </Card>
                </div>
              )}

              {selectedPayment.notes && (
                <div className="mb-3">
                  <h6>Student Notes</h6>
                  <p className="bg-light p-2 rounded">{selectedPayment.notes}</p>
                </div>
              )}

              {["pending", "processing"].includes(selectedPayment.payment_status) && (
                <Card className="border-warning">
                  <Card.Header className="bg-warning text-dark">
                    <h6 className="mb-0">Verification Action</h6>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-3">
                      <Form.Label>Transaction ID (optional)</Form.Label>
                      <Form.Control
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter bank transaction ID"
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Verification Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={verifyNotes}
                        onChange={(e) => setVerifyNotes(e.target.value)}
                        placeholder="Add notes about the verification decision"
                      />
                    </Form.Group>
                    <div className="d-flex gap-2 justify-content-end">
                      <Button
                        variant="success"
                        onClick={() => handleVerify(true)}
                        disabled={verifying}
                      >
                        {verifying ? <Spinner size="sm" className="me-2" /> : <FaCheck className="me-2" />}
                        Approve Payment
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => handleVerify(false)}
                        disabled={verifying}
                      >
                        {verifying ? <Spinner size="sm" className="me-2" /> : <FaTimes className="me-2" />}
                        Reject Payment
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
