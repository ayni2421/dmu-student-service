import React, { useEffect, useState } from "react";
import { Alert, Badge, Button, Card, Form, Spinner } from "react-bootstrap";
import { FaCheckCircle, FaCreditCard, FaMobileAlt, FaUniversity, FaMoneyBillWave, FaUpload } from "react-icons/fa";
import API from "../services/api";

const PAYMENT_METHODS = [
  { value: "credit_card", label: "Credit / Debit Card", icon: FaCreditCard },
  { value: "mobile_money", label: "Mobile Money (Telebirr, M-Pesa)", icon: FaMobileAlt },
  { value: "bank_transfer", label: "Bank Transfer (CBE)", icon: FaUniversity },
  { value: "cash", label: "Cash Payment (Registrar Office)", icon: FaMoneyBillWave },
  { value: "other", label: "Other / Sponsor", icon: FaCreditCard },
];

const statusVariant = {
  pending: "warning",
  processing: "info",
  completed: "success",
  paid: "success",
  verified: "success",
  failed: "danger",
  not_required: "secondary",
};

export default function PaymentComponent({ request, onPaymentChange }) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState({
    payment_method: "",
    proof: null,
    notes: "",
  });

  useEffect(() => {
    const loadPayment = async () => {
      if (!request?.id) return;
      setLoading(true);
      try {
        const res = await API.get(`/payments/request/${request.id}`);
        setPayment(res.data);
      } catch (err) {
        console.error("Failed to load payment info:", err);
      } finally {
        setLoading(false);
      }
    };
    loadPayment();
  }, [request?.id]);

  const initiatePayment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    // Validate request before sending
    if (!request?.id) {
      setError("Invalid request - missing request ID");
      setSubmitting(false);
      return;
    }

    if (!request.payment_required) {
      setError("This request does not require payment");
      setSubmitting(false);
      return;
    }

    if (!form.payment_method) {
      setError("Please select a payment method");
      setSubmitting(false);
      return;
    }

    if (!request.fee_amount || request.fee_amount <= 0) {
      setError("Invalid payment amount");
      setSubmitting(false);
      return;
    }

    console.log("Initiating payment with:", {
      request_id: request.id,
      payment_method: form.payment_method,
      amount: request.fee_amount,
      payment_required: request.payment_required,
      payment_status: request.payment_status
    });

    try {
      const res = await API.post("/payments/initiate", {
        request_id: request.id,
        payment_method: form.payment_method,
        amount: request.fee_amount,
      });
      console.log("Payment initiation successful:", res.data);
      setPayment(res.data.payment);
      setSuccess("Payment initiated successfully. Upload your proof to finish.");
      onPaymentChange?.();
    } catch (err) {
      console.error("Payment initiation failed:", err.response?.data);
      setError(err.response?.data?.message || "Failed to initiate payment");
    } finally {
      setSubmitting(false);
    }
  };

  const uploadProof = async (e) => {
    e.preventDefault();
    if (!payment?.id) return;
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const fd = new FormData();
      fd.append("payment_id", payment.id);
      if (form.proof) {
        fd.append("proof", form.proof);
      }
      if (form.notes) {
        fd.append("notes", form.notes);
      }
      const res = await API.post("/payments/proof", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPayment(res.data.payment);
      setSuccess("Payment proof uploaded. Waiting for admin verification.");
      onPaymentChange?.();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload proof");
    } finally {
      setSubmitting(false);
    }
  };

  if (!request?.payment_required) {
    return null;
  }

  if (loading) {
    return (
      <Card className="p-4 shadow-sm">
        <Spinner animation="border" size="sm" className="me-2" />
        Loading payment information...
      </Card>
    );
  }

  const effectiveStatus = payment?.payment_status || request?.payment_status || "pending";

  if (["paid", "verified", "completed"].includes(effectiveStatus)) {
    return (
      <Card className="p-4 border-success shadow-sm">
        <div className="d-flex align-items-center mb-3">
          <FaCheckCircle className="text-success me-2" size={22} />
          <h5 className="mb-0">Payment Verified</h5>
        </div>
        <p className="text-muted">
          Your payment of <strong>{request.fee_amount} ETB</strong> is verified. The registrar is processing your request.
        </p>
        {payment && (
          <div className="small">
            <p className="mb-1"><strong>Method:</strong> {payment.payment_method?.replace(/_/g, " ")}</p>
            <p className="mb-1"><strong>Reference:</strong> {payment.payment_reference}</p>
            {payment.payment_date && (
              <p className="mb-0"><strong>Paid On:</strong> {new Date(payment.payment_date).toLocaleString()}</p>
            )}
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-4 shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Payment Required</h5>
        <Badge bg={statusVariant[effectiveStatus] || "secondary"}>{effectiveStatus.toUpperCase()}</Badge>
      </div>
      <Alert variant="warning" className="d-flex justify-content-between align-items-center">
        <div>
          <div className="text-muted small">Amount due</div>
          <div className="fs-3 fw-bold">{request.fee_amount} ETB</div>
        </div>
        <FaCreditCard size={32} className="text-warning" />
      </Alert>

      {request.payment_instructions && (
        <Alert variant="info">
          <strong>Registrar Instructions:</strong>
          <p className="mb-0 mt-1">{request.payment_instructions}</p>
        </Alert>
      )}

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {!payment && (
        <Form onSubmit={initiatePayment}>
          <Form.Group className="mb-3">
            <Form.Label>Select Payment Method</Form.Label>
            <div className="d-grid gap-2">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                return (
                  <Button
                    key={method.value}
                    type="button"
                    variant={form.payment_method === method.value ? "primary" : "outline-primary"}
                    className="d-flex align-items-center"
                    onClick={() => setForm((prev) => ({ ...prev, payment_method: method.value }))}
                  >
                    <Icon className="me-2" />
                    {method.label}
                  </Button>
                );
              })}
            </div>
          </Form.Group>
          <Button type="submit" variant="primary" disabled={!form.payment_method || submitting} className="w-100">
            {submitting ? <Spinner size="sm" className="me-2" /> : null}
            Initiate Payment
          </Button>
        </Form>
      )}

      {payment && (
        <Form onSubmit={uploadProof} className="mt-3">
          <Alert variant="info">
            Payment Reference: <strong>{payment.payment_reference}</strong>
            <br />
            Method: {payment.payment_method?.replace(/_/g, " ")}
          </Alert>
          <Form.Group className="mb-3">
            <Form.Label>Upload Payment Proof</Form.Label>
            <Form.Control
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setForm((prev) => ({ ...prev, proof: e.target.files?.[0] || null }))}
            />
            <Form.Text className="text-muted">Upload receipt or confirmation (max 5MB).</Form.Text>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Notes (optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Transaction reference, sender name, etc."
            />
          </Form.Group>
          <Button type="submit" variant="primary" disabled={submitting || !form.proof} className="w-100">
            {submitting ? <Spinner size="sm" className="me-2" /> : <FaUpload className="me-2" />}
            Upload Proof
          </Button>
        </Form>
      )}
    </Card>
  );
}

