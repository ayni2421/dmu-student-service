// frontend/src/components/RequestForm.jsx
import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { Card, Form, Button, InputGroup, Alert, Spinner, Badge, Row, Col } from "react-bootstrap";
import { FaUser, FaAlignLeft, FaInfoCircle, FaPaperPlane, FaPhone, FaExclamationTriangle, FaTimes, FaIdBadge, FaGraduationCap } from "react-icons/fa";

export default function RequestForm({ onSuccess }) {
  const { user } = useContext(AuthContext);
  const [types, setTypes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ 
    typeId: "", 
    customTypeName: "",
    useCustomType: false, // Toggle between dropdown and custom input
    departmentId: "", 
    description: "",
    priority: "normal",
    phone: "",
    requestData: {}
  });
  const [files, setFiles] = useState([]);
  const [fileStatuses, setFileStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [academicSummary, setAcademicSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [typesRes, departmentsRes] = await Promise.all([
          API.get("/request-types"),
          API.get("/departments"),
        ]);
        setTypes(typesRes.data || []);
        setDepartments(departmentsRes.data || []);
      } catch (err) {
        console.error("Error fetching initial data:", err);
        setError("Failed to load request options. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const loadAcademicSummary = async () => {
      setSummaryLoading(true);
      setSummaryError(null);
      try {
        const res = await API.get("/student/academic-summary");
        setAcademicSummary(res.data);
        setForm((prev) => {
          if (prev.phone && prev.phone.trim().length > 0) return prev;
          return { ...prev, phone: res.data?.phone || "" };
        });
      } catch (err) {
        console.error("Failed to load academic summary:", err);
        setSummaryError("We could not load your student record. Please complete your profile.");
      } finally {
        setSummaryLoading(false);
      }
    };
    loadAcademicSummary();
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    const fileResults = selectedFiles.map(file => {
      let status = 'success';
      let message = `✓ ${file.name} ready to upload`;

      if (file.size > maxSize) {
        status = 'error';
        message = `✗ ${file.name} is too large (max 5MB)`;
      } else if (!allowedTypes.includes(file.type)) {
        status = 'error';
        message = `✗ ${file.name} unsupported type (JPEG, PNG, PDF, DOC, DOCX only)`;
      }

      return { file, status, message };
    });

    const validFiles = fileResults.filter(result => result.status === 'success').map(result => result.file);
    const newStatuses = fileResults.map(result => ({ status: result.status, message: result.message }));

    if (files.length + validFiles.length > 5) {
      const excessCount = (files.length + validFiles.length) - 5;
      setError(`Too many files selected. Maximum 5 files allowed. ${excessCount} file(s) were not added.`);
      validFiles.splice(5 - files.length); // Keep only what's needed to reach the limit
      newStatuses.forEach((status, index) => {
        if (index >= validFiles.length) {
          status.status = 'error';
          status.message = `✗ ${selectedFiles[index].name} exceeds total file limit`;
        }
      });
    } else {
      setError(null);
    }

    setFiles([...files, ...validFiles]);
    setFileStatuses([...fileStatuses, ...newStatuses]);

    // Show success message for valid files
    const successCount = newStatuses.filter(s => s.status === 'success').length;
    const errorCount = newStatuses.filter(s => s.status === 'error').length;

    if (successCount > 0 && errorCount === 0) {
      setSuccessMessage(`${successCount} file(s) ready for upload!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } else if (successCount > 0 && errorCount > 0) {
      setSuccessMessage(`${successCount} file(s) ready, ${errorCount} file(s) rejected.`);
      setTimeout(() => setSuccessMessage(null), 5000);
    }

    // Clear file input
    e.target.value = '';
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setFileStatuses(fileStatuses.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getRequestSpecificFields = () => {
    // Only show request-specific fields for predefined types, not custom types
    if (form.useCustomType) return null;
    
    const selectedType = types.find(t => t.id === parseInt(form.typeId));
    if (!selectedType) return null;

    const typeName = selectedType.name?.toLowerCase() || "";
    
    // Transcript Request
    if (typeName.includes("transcript")) {
      return (
        <>
          <Form.Group className="mb-3" controlId="numCopies">
            <Form.Label>Number of Copies</Form.Label>
            <Form.Select
              value={form.requestData.numCopies || ""}
              onChange={(e) => setForm({
                ...form,
                requestData: { ...form.requestData, numCopies: e.target.value }
              })}
            >
              <option value="">Select...</option>
              <option value="1">1 Copy</option>
              <option value="2">2 Copies</option>
              <option value="3">3 Copies</option>
              <option value="4">4 Copies</option>
              <option value="5">5+ Copies</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3" controlId="transcriptPurpose">
            <Form.Label>Purpose</Form.Label>
            <Form.Select
              value={form.requestData.transcriptPurpose || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestData: { ...form.requestData, transcriptPurpose: e.target.value },
                })
              }
            >
              <option value="">Select...</option>
              <option value="graduate_school">Graduate School Application</option>
              <option value="employment">Employment/Internship</option>
              <option value="transfer">Transfer/Exchange</option>
              <option value="personal">Personal Record</option>
              <option value="other">Other</option>
            </Form.Select>
          </Form.Group>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="needByDate">
                <Form.Label>Need By (Date)</Form.Label>
                <Form.Control
                  type="date"
                  value={form.requestData.needByDate || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requestData: { ...form.requestData, needByDate: e.target.value },
                    })
                  }
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="contactPerson">
                <Form.Label>Recipient/Institution Name</Form.Label>
                <Form.Control
                  type="text"
                  value={form.requestData.contactPerson || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requestData: { ...form.requestData, contactPerson: e.target.value },
                    })
                  }
                  placeholder="Who should we address it to?"
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3" controlId="includeSeal">
            <Form.Check
              type="checkbox"
              label="Include official seal and signature"
              checked={Boolean(form.requestData.includeSeal)}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestData: { ...form.requestData, includeSeal: e.target.checked },
                })
              }
            />
          </Form.Group>
        </>
      );
    }

    // Grade Report
    if (typeName.includes("grade")) {
      return (
        <>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="gradeSemester">
                <Form.Label>Semester</Form.Label>
                <Form.Select
                  value={form.requestData.gradeSemester || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requestData: { ...form.requestData, gradeSemester: e.target.value },
                    })
                  }
                >
                  <option value="">Select...</option>
                  <option value="fall">Fall</option>
                  <option value="spring">Spring</option>
                  <option value="summer">Summer</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="gradeYear">
                <Form.Label>Academic Year</Form.Label>
                <Form.Control
                  type="text"
                  value={form.requestData.gradeYear || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requestData: { ...form.requestData, gradeYear: e.target.value },
                    })
                  }
                  placeholder="e.g., 2024/2025"
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3" controlId="coursesNeeded">
            <Form.Label>Specific Courses (optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows="3"
              value={form.requestData.coursesNeeded || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestData: { ...form.requestData, coursesNeeded: e.target.value },
                })
              }
              placeholder="List course names/codes if the grade report should highlight specific classes."
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="gradeDelivery">
            <Form.Label>Delivery Preference</Form.Label>
            <Form.Select
              value={form.requestData.gradeDelivery || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestData: { ...form.requestData, gradeDelivery: e.target.value },
                })
              }
            >
              <option value="">Select...</option>
              <option value="pickup">Pickup at Registrar</option>
              <option value="email">Email</option>
              <option value="advisor">Send to Advisor</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3" controlId="needsStamp">
            <Form.Check
              type="checkbox"
              label="Need official stamp/signature"
              checked={Boolean(form.requestData.needsStamp)}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestData: { ...form.requestData, needsStamp: e.target.checked },
                })
              }
            />
          </Form.Group>
        </>
      );
    }

    // ID Card Replacement
    if (typeName.includes("id") || typeName.includes("card")) {
      return (
        <>
          <Form.Group className="mb-3" controlId="reason">
            <Form.Label>Reason for Replacement</Form.Label>
            <Form.Select
              value={form.requestData.reason || ""}
              onChange={(e) => setForm({
                ...form,
                requestData: { ...form.requestData, reason: e.target.value }
              })}
            >
              <option value="">Select...</option>
              <option value="lost">Lost</option>
              <option value="stolen">Stolen</option>
              <option value="damaged">Damaged</option>
              <option value="expired">Expired</option>
              <option value="other">Other</option>
            </Form.Select>
          </Form.Group>
          {form.requestData.reason === "stolen" && (
            <Form.Group className="mb-3" controlId="policeReport">
              <Form.Label>Police Report Number (if applicable)</Form.Label>
              <Form.Control
                type="text"
                value={form.requestData.policeReport || ""}
                onChange={(e) => setForm({
                  ...form,
                  requestData: { ...form.requestData, policeReport: e.target.value }
                })}
                placeholder="Enter police report number..."
              />
            </Form.Group>
          )}
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group controlId="oldIdNumber">
                <Form.Label>Current ID Number</Form.Label>
                <Form.Control
                  type="text"
                  value={form.requestData.oldIdNumber || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requestData: { ...form.requestData, oldIdNumber: e.target.value },
                    })
                  }
                  placeholder="e.g., DMU-IT-2022-0001"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="preferredPickupDate">
                <Form.Label>Preferred Pickup Date</Form.Label>
                <Form.Control
                  type="date"
                  value={form.requestData.preferredPickupDate || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      requestData: { ...form.requestData, preferredPickupDate: e.target.value },
                    })
                  }
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3" controlId="needTempPass">
            <Form.Check
              type="checkbox"
              label="I need a temporary access pass while waiting"
              checked={Boolean(form.requestData.needTempPass)}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestData: { ...form.requestData, needTempPass: e.target.checked },
                })
              }
            />
          </Form.Group>
        </>
      );
    }

    // Lab Access
    if (typeName.includes("lab") || typeName.includes("access")) {
      return (
        <>
          <Form.Group className="mb-3" controlId="labName">
            <Form.Label>Lab Name</Form.Label>
            <Form.Control
              type="text"
              value={form.requestData.labName || ""}
              onChange={(e) => setForm({
                ...form,
                requestData: { ...form.requestData, labName: e.target.value }
              })}
              placeholder="Enter lab name..."
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="supervisor">
            <Form.Label>Supervisor Name</Form.Label>
            <Form.Control
              type="text"
              value={form.requestData.supervisor || ""}
              onChange={(e) => setForm({
                ...form,
                requestData: { ...form.requestData, supervisor: e.target.value }
              })}
              placeholder="Enter supervisor name..."
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="purpose">
            <Form.Label>Purpose</Form.Label>
            <Form.Select
              value={form.requestData.purpose || ""}
              onChange={(e) => setForm({
                ...form,
                requestData: { ...form.requestData, purpose: e.target.value }
              })}
            >
              <option value="">Select...</option>
              <option value="course_project">Course Project</option>
              <option value="research">Research</option>
              <option value="thesis">Thesis Work</option>
              <option value="other">Other</option>
            </Form.Select>
          </Form.Group>
        </>
      );
    }

    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const formData = new FormData();
      
      // Add request type (either typeId or customTypeName)
      if (form.useCustomType) {
        formData.append("customTypeName", form.customTypeName);
      } else {
        formData.append("typeId", form.typeId);
      }
      
      formData.append("departmentId", form.departmentId);
      formData.append("description", form.description);
      formData.append("priority", form.priority);
      if (form.phone) formData.append("phone", form.phone);
      if (Object.keys(form.requestData).length > 0) {
        formData.append("requestData", JSON.stringify(form.requestData));
      }

      // Append files
      console.log("Appending files to FormData:", files.length);
      files.forEach((file, index) => {
        console.log(`Appending file ${index + 1}:`, file.name, file.size, file.type);
        formData.append("attachments", file);
      });

      // Debug: Check FormData contents
      console.log("FormData contents:");
      for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(`${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
        } else {
          console.log(`${key}: ${value}`);
        }
      }

      await API.post("/student/requests", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Reset form
      setForm({
        typeId: "",
        customTypeName: "",
        useCustomType: false,
        departmentId: "",
        description: "",
        priority: "normal",
        phone: "",
        requestData: {}
      });
      setFiles([]);
      setFileStatuses([]);
      setSuccessMessage("Request submitted successfully!");
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Request submission failed:", err);
      setError(err.response?.data?.message || "Failed to submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderAcademicSummary = () => (
    <Card className="shadow-sm border-0 h-100">
      <Card.Header className="bg-light d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center gap-2">
          <FaIdBadge className="text-primary" />
          <span className="fw-semibold">Academic Info</span>
        </div>
        {academicSummary && (
          <Button
            as={Link}
            to="/student-profile"
            variant="link"
            size="sm"
            className="text-decoration-none p-0"
          >
            <i className="fas fa-edit"></i>
          </Button>
        )}
      </Card.Header>
      <Card.Body>
        {summaryLoading ? (
          <div className="text-center py-4">
            <Spinner animation="border" size="sm" />
          </div>
        ) : summaryError ? (
          <Alert variant="warning" className="mb-0">
            <small>{summaryError}</small>
            <div className="mt-2">
              <Button as={Link} to="/student-profile" variant="outline-primary" size="sm">
                Update Now
              </Button>
            </div>
          </Alert>
        ) : academicSummary ? (
          <>
            {/* Student ID */}
            <div className="mb-3 pb-3 border-bottom">
              <div className="text-muted small mb-1">Student ID</div>
              <h5 className="mb-0 fw-bold">{academicSummary.studentId || "—"}</h5>
            </div>

            {/* Program Info */}
            <div className="mb-3">
              <div className="text-muted small mb-2">Program</div>
              <div className="fw-semibold mb-2">
                {academicSummary.program || academicSummary.department || "Not set"}
              </div>
              <div className="d-flex flex-wrap gap-2">
                <Badge bg="secondary">Year {academicSummary.currentYear ?? "—"}</Badge>
                <Badge bg="info" text="dark">Sem {academicSummary.currentSemester ?? "—"}</Badge>
                {academicSummary.cgpa && (
                  <Badge bg="success">CGPA: {academicSummary.cgpa}</Badge>
                )}
              </div>
            </div>

            {/* Recent Grades */}
            {Array.isArray(academicSummary.gradeHistory) && academicSummary.gradeHistory.length > 0 && (
              <div className="mt-3 pt-3 border-top">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <FaGraduationCap className="text-primary" />
                  <strong className="small">Recent Grades</strong>
                </div>
                <div className="d-flex flex-column gap-2">
                  {academicSummary.gradeHistory.slice(0, 3).map((entry, idx) => (
                    <div key={idx} className="d-flex justify-content-between align-items-center bg-light rounded px-2 py-1">
                      <span className="small">
                        {entry?.course || entry?.courseCode || `Course ${idx + 1}`}
                      </span>
                      <Badge bg="primary">{entry?.grade || entry?.result || "—"}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <Alert variant="info" className="mb-0">
            <small>Complete your profile to auto-fill request forms.</small>
            <div className="mt-2">
              <Button as={Link} to="/student-profile" variant="primary" size="sm">
                Complete Profile
              </Button>
            </div>
          </Alert>
        )}
      </Card.Body>
    </Card>
  );

  const renderFormCard = () => (
    <Card className="p-4 shadow-lg h-100">
      <Card.Title className="text-center text-primary mb-4">Submit New Request</Card.Title>
      <Card.Body className="p-0">
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" />
            <p className="mt-2 mb-0">Loading request form...</p>
          </div>
        ) : (
          <>
            {successMessage && <Alert variant="success">{successMessage}</Alert>}
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={submit}>
          <Form.Group className="mb-3" controlId="requestTypeOption">
            <Form.Label>Request Type <span className="text-danger">*</span></Form.Label>
            <div className="mb-2">
              <Form.Check
                type="radio"
                id="selectFromList"
                name="typeOption"
                label="Select from list"
                checked={!form.useCustomType}
                onChange={() => setForm({ ...form, useCustomType: false, typeId: "", customTypeName: "", requestData: {} })}
                className="mb-2"
              />
              <Form.Check
                type="radio"
                id="customType"
                name="typeOption"
                label="Write your own request type"
                checked={form.useCustomType}
                onChange={() => setForm({ ...form, useCustomType: true, typeId: "", requestData: {} })}
              />
            </div>
            
            {!form.useCustomType ? (
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaInfoCircle /></InputGroup.Text>
                <Form.Select
                  required={!form.useCustomType}
                  value={form.typeId}
                  onChange={(e) => setForm({ ...form, typeId: e.target.value, requestData: {} })}
                >
                  <option value="">Choose from list...</option>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Form.Select>
              </InputGroup>
            ) : (
              <InputGroup className="shadow-sm">
                <InputGroup.Text><FaInfoCircle /></InputGroup.Text>
                <Form.Control
                  type="text"
                  required={form.useCustomType}
                  value={form.customTypeName}
                  onChange={(e) => setForm({ ...form, customTypeName: e.target.value })}
                  placeholder="Enter your request type (e.g., Library Book Renewal, Parking Permit, etc.)"
                  minLength={3}
                  maxLength={100}
                />
              </InputGroup>
            )}
            <Form.Text className="text-muted">
              {form.useCustomType 
                ? "Describe the type of request you need (3-100 characters)" 
                : "Select a common request type from the list"}
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3" controlId="department">
            <Form.Label>Department <span className="text-danger">*</span></Form.Label>
            <InputGroup className="shadow-sm">
              <InputGroup.Text><FaUser /></InputGroup.Text>
              <Form.Select
                required
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
              >
                <option value="">Choose...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Form.Select>
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3" controlId="priority">
            <Form.Label>Priority <span className="text-danger">*</span></Form.Label>
            <Form.Select
              required
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="normal">Normal (3-5 business days)</option>
              <option value="urgent">Urgent (24-48 hours)</option>
              <option value="low">Low (1-2 weeks)</option>
            </Form.Select>
            {form.priority === "urgent" && (
              <Form.Text className="text-warning d-flex align-items-center gap-1 mt-1">
                <FaExclamationTriangle /> Urgent requests may require additional documentation
              </Form.Text>
            )}
          </Form.Group>

          <Form.Group className="mb-3" controlId="phone">
            <Form.Label>Contact Phone Number</Form.Label>
            <InputGroup className="shadow-sm">
              <InputGroup.Text><FaPhone /></InputGroup.Text>
              <Form.Control
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Enter your phone number (optional)"
                maxLength={20}
              />
            </InputGroup>
            <Form.Text className="text-muted">We'll contact you if we need more information</Form.Text>
          </Form.Group>

          {/* Request-specific fields */}
          {getRequestSpecificFields()}

          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Description <span className="text-danger">*</span></Form.Label>
            <InputGroup className="shadow-sm">
              <InputGroup.Text><FaAlignLeft /></InputGroup.Text>
              <Form.Control
                as="textarea"
                rows="4"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Briefly describe your request..."
                required
                maxLength={2000}
              />
            </InputGroup>
            <Form.Text className="text-muted">{form.description.length}/2000 characters</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3" controlId="attachments">
            <Form.Label>Attachments (Optional)</Form.Label>
            <Form.Control
              type="file"
              multiple
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <Form.Text className="text-muted">
              Upload supporting documents (PDF, DOC, DOCX, JPG, PNG). Max 5 files, 5MB each.
            </Form.Text>
            
            {files.length > 0 && (
              <div className="mt-2">
                {files.map((file, index) => (
                  <div key={index} className={`mb-2 p-2 rounded border ${
                    fileStatuses[index]?.status === 'error' ? 'border-danger bg-danger bg-opacity-10' :
                    fileStatuses[index]?.status === 'success' ? 'border-success bg-success bg-opacity-10' :
                    'border-secondary bg-light'
                  }`}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <span className={`fw-semibold ${
                          fileStatuses[index]?.status === 'error' ? 'text-danger' :
                          fileStatuses[index]?.status === 'success' ? 'text-success' :
                          'text-secondary'
                        }`}>
                          {fileStatuses[index]?.message || `${file.name} (${formatFileSize(file.size)})`}
                        </span>
                      </div>
                      <FaTimes
                        style={{ cursor: "pointer" }}
                        className="text-muted"
                        onClick={() => removeFile(index)}
                        title="Remove file"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Form.Group>

          <Button variant="primary" type="submit" className="w-100 d-flex align-items-center justify-content-center gap-2 mt-4" disabled={submitting}>
            {submitting ? <Spinner animation="border" size="sm" /> : <FaPaperPlane />}
            {submitting ? "Submitting..." : "Submit Request"}
          </Button>
            </Form>
          </>
        )}
      </Card.Body>
    </Card>
  );

  return (
    <div className="container py-4">
      <Row className="g-4">
        <Col lg={4} md={5}>
          {renderAcademicSummary()}
        </Col>
        <Col lg={8} md={7}>
          {renderFormCard()}
        </Col>
      </Row>
    </div>
  );
}
