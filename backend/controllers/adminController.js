// backend/controllers/adminController.js
import Request from "../models/Request.js";
import RequestType from "../models/RequestType.js";
import Department from "../models/Department.js";
import User from "../models/User.js";
import Payment from "../models/Payment.js";
import { sendEmail } from "../services/emailService.js";
import StudentProfile from "../models/StudentProfile.js";
import { validationResult } from "express-validator"; // Import validationResult
import bcrypt from "bcryptjs";
import WorkflowEngine from "../services/workflowService.js";
import { createNotificationForUser } from "../services/notificationService.js";
import { Op } from "sequelize";

export const getAllRequests = async (req, res) => {
  try {
    let whereClause = {};
    
    // Filter requests based on user role
    switch (req.user.role) {
      case 'superadmin':
      case 'admin':
        // Superadmin and admin can see all requests
        break;
        
      case 'registrar':
        // Registrar sees requests assigned to them or academic-related requests
        whereClause = {
          [Op.or]: [
            { assigned_to: req.user.id },
            { status: { [Op.in]: ['pending', 'academic_review', 'in_progress'] } }
          ]
        };
        break;
        
      case 'finance_officer':
        // Finance officer sees payment-related requests
        whereClause = {
          [Op.or]: [
            { assigned_to: req.user.id },
            { payment_required: true },
            { status: { [Op.in]: ['payment_processing', 'pending_payment'] } }
          ]
        };
        break;
        
      case 'department_head':
        // Department head sees requests from their department or assigned to them
        whereClause = {
          [Op.or]: [
            { assigned_to: req.user.id },
            { status: { [Op.in]: ['department_approval', 'pending'] } }
          ]
        };
        break;
        
      case 'student_affairs':
        // Student affairs sees student service requests
        whereClause = {
          [Op.or]: [
            { assigned_to: req.user.id },
            { status: { [Op.in]: ['student_services', 'pending'] } }
          ]
        };
        break;
        
      default:
        // Other roles only see requests assigned to them
        whereClause = { assigned_to: req.user.id };
    }

    const rows = await Request.findAll({
      where: whereClause,
      include: [
        User,
        { model: RequestType, required: false }, // Optional for custom types
        Department
      ],
      order: [["createdAt","DESC"]]
    });

    res.json(rows);
  } catch (error) {
    console.error("Error in getAllRequests:", error);
    res.status(500).json({ 
      message: "Failed to fetch requests", 
      error: error.message 
    });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    let whereClause = {};
    
    // Filter payments based on user role
    switch (req.user.role) {
      case 'superadmin':
      case 'admin':
        // Superadmin and admin can see all payments
        break;
        
      case 'finance_officer':
        // Finance officer sees payments that need verification or are assigned to them
        whereClause = {
          [Op.or]: [
            { '$Request.assigned_to$': req.user.id },
            { '$Request.payment_required$': true },
            { '$Request.payment_status$': { [Op.in]: ['pending', 'paid'] } }
          ]
        };
        break;
        
      default:
        // Other roles shouldn't see payments
        return res.status(403).json({ message: "Access denied - insufficient permissions for payments" });
    }

    const payments = await Payment.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          attributes: ["id", "name", "email"]
        },
        {
          model: Request,
          attributes: ["id", "description", "status", "custom_type_name", "assigned_to", "payment_required", "payment_status"],
          include: [{
            model: RequestType,
            attributes: ["name"],
            required: false
          }]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments for admin:", error);
    res.status(500).json({ message: "Failed to fetch payments" });
  }
};

export const getRequestTypes = async (req, res) => {
  const types = await RequestType.findAll();
  res.json(types);
};

export const addRequestType = async (req, res) => {
  const { name, description } = req.body;
  const t = await RequestType.create({ name, description });
  res.status(201).json(t);
};

export const getDepartments = async (req, res) => {
  const d = await Department.findAll();
  res.json(d);
};

export const addDepartment = async (req, res) => {
  const { name } = req.body;
  const d = await Department.create({ name });
  res.status(201).json(d);
};

export const updateRequestAdmin = async (req, res) => {
  const id = req.params.id;
  const { status, notes, assigned_to, payment_required, fee_amount, payment_instructions } = req.body;

  // Check for validation errors from express-validator
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.error("Validation errors in updateRequestAdmin:", errors.array());
    return res.status(400).json({
      message: "Validation failed for request update",
      errors: errors.array(),
    });
  }

  const request = await Request.findByPk(id, {
    include: [
      User,
      { model: RequestType, required: false }, // Optional for custom types
      Department,
    ],
  });
  if (!request) return res.status(404).json({ message: "Request not found" });

  try {
    const normalizedPaymentRequired =
      payment_required === undefined
        ? undefined
        : payment_required === true ||
          payment_required === "true" ||
          payment_required === 1 ||
          payment_required === "1";
    const normalizedFeeAmount = fee_amount !== undefined ? Number(fee_amount) : undefined;

    if (normalizedFeeAmount !== undefined && Number.isNaN(normalizedFeeAmount)) {
      return res.status(400).json({ message: "fee_amount must be a valid number" });
    }

    const paymentWasRequiredBefore = request.payment_required;
    const isEnablingPayment = normalizedPaymentRequired === true && !paymentWasRequiredBefore;
    const isDisablingPayment = normalizedPaymentRequired === false && paymentWasRequiredBefore;

    if (isEnablingPayment && (normalizedFeeAmount === undefined || normalizedFeeAmount <= 0)) {
      return res.status(400).json({ message: "fee_amount is required when marking a request as payable." });
    }

    if (normalizedPaymentRequired === undefined && normalizedFeeAmount !== undefined && !paymentWasRequiredBefore) {
      return res.status(400).json({
        message: "Enable payment_required before setting a fee for this request.",
      });
    }

    // Only validate payment_instructions if it's being set to a non-empty value
    if (payment_instructions !== undefined && payment_instructions !== null && payment_instructions !== "") {
      const paymentStillRequired =
        normalizedPaymentRequired === true ||
        (normalizedPaymentRequired === undefined && paymentWasRequiredBefore);
      if (!paymentStillRequired) {
        return res.status(400).json({
          message: "payment_instructions can only be set when payment is required.",
        });
      }
    }

    // Handle payment fields
    const updateData = {
      status: status ?? request.status,
      notes: notes ?? request.notes,
      assigned_to: assigned_to ?? request.assigned_to,
      updated_by: req.user.id,
    };

    if (payment_instructions !== undefined) {
      updateData.payment_instructions = payment_instructions;
    }

    if (normalizedPaymentRequired !== undefined) {
      updateData.payment_required = normalizedPaymentRequired;
      if (!normalizedPaymentRequired) {
        updateData.payment_status = "not_required";
        updateData.fee_amount = null;
        updateData.payment_instructions = null;
      } else {
        if (normalizedFeeAmount !== undefined) {
          updateData.fee_amount = normalizedFeeAmount;
        } else if (request.fee_amount) {
          updateData.fee_amount = request.fee_amount;
        }

        const retainPaidStatus = ["paid", "verified"].includes(request.payment_status);
        updateData.payment_status = retainPaidStatus ? request.payment_status : "pending";

        if (updateData.payment_instructions === undefined) {
          updateData.payment_instructions = request.payment_instructions;
        }
      }
    } else if (normalizedFeeAmount !== undefined && request.payment_required) {
      updateData.fee_amount = normalizedFeeAmount;
    }

    await request.update(updateData);

    await request.reload({
      include: [
        User,
        { model: RequestType, required: false }, // Optional for custom types
        Department,
      ],
    });

    // Handle workflow status changes and advancement
    if (status && status !== request.status) {
      try {
        await WorkflowEngine.handleStatusChange(request.id, status, req.user);
        
        // If status is approved/completed, advance workflow if applicable
        if (['approved', 'completed'].includes(status) && request.workflow_roles && request.workflow_roles.length > 0) {
          await WorkflowEngine.advanceWorkflow(request, req.user);
        }
      } catch (workflowError) {
        console.error("Workflow status change error:", workflowError);
        // Continue with normal processing even if workflow fails
      }
    }

    // In-app notification
    if (request.user_id) {
      const requestTypeName = request.RequestType?.name || request.custom_type_name || "Request";
      let notificationMessage = `Your request "${requestTypeName}" is now ${request.status}.`;
      
      const paymentIsNowRequired = request.payment_required;
      const paymentAmountForNotification =
        normalizedFeeAmount !== undefined ? normalizedFeeAmount : request.fee_amount;
      const paymentInstructionsForNotification =
        payment_instructions !== undefined
          ? payment_instructions
          : request.payment_instructions;

      // If payment was just required or updated, add payment info to notification
      if (
        paymentIsNowRequired &&
        paymentAmountForNotification &&
        (isEnablingPayment || normalizedFeeAmount !== undefined || payment_instructions !== undefined)
      ) {
        notificationMessage = `Your request "${requestTypeName}" requires payment of ${paymentAmountForNotification} ETB (CBE Birr). Please follow the registrar instructions to continue.`;
      }
      
      await createNotificationForUser({
        userId: request.user_id,
        title:
          paymentIsNowRequired && paymentAmountForNotification
            ? "Payment Required"
            : "Request Update",
        message:
          paymentIsNowRequired && paymentAmountForNotification && paymentInstructionsForNotification
            ? `${notificationMessage}\n\nInstructions: ${paymentInstructionsForNotification}`
            : notificationMessage,
        type:
          paymentIsNowRequired && paymentAmountForNotification
            ? "payment_required"
            : "request_status_change",
        link: `/requests/${request.id}`,
        metadata: {
          requestId: request.id,
          status: request.status,
          updatedBy: req.user.id,
          payment_required: paymentIsNowRequired,
          fee_amount: paymentAmountForNotification,
        },
      });
    }

    // Email notification (stub)
    if (request.User?.email) {
      const requestTypeName = request.RequestType?.name || request.custom_type_name || "Request";
      let emailSubject = "Your request status has changed";
      let emailBody = `Hello ${request.User.name},\n\nYour request "${requestTypeName}" is now "${request.status}".\n\nNotes: ${request.notes || "N/A"}`;
      
      if (
        request.payment_required &&
        request.fee_amount &&
        (isEnablingPayment || normalizedFeeAmount !== undefined || payment_instructions !== undefined)
      ) {
        emailSubject = "Payment Required for Your Request";
        emailBody = `Hello ${request.User.name},\n\nYour request "${requestTypeName}" requires payment.\n\nPayment Amount: ${request.fee_amount} ETB (CBE Birr)\n${
          request.payment_instructions
            ? `\nRegistrar Instructions: ${request.payment_instructions}\n`
            : "\n"
        }Please log in to your account and proceed to payment via the service hub.\n\nNotes: ${
          request.notes || "N/A"
        }`;
      }
      
      await sendEmail(
        request.User.email,
        emailSubject,
        emailBody
      );
    }

    res.json(request);
  } catch (error) {
    console.error("Error in updateRequestAdmin:", error);
    return res.status(500).json({ message: "Failed to update request due to server error." });
  }
};

export const deleteUser = async (req, res) => {
  const userId = req.params.id;

  try {
    // First, delete the associated StudentProfile (if one exists)
    await StudentProfile.destroy({
      where: { user_id: userId },
    });

    // Then, delete the User
    const deleted = await User.destroy({
      where: { id: userId },
    });

    if (deleted) {
      res.status(200).json({ message: "User and associated profile deleted successfully." });
    } else {
      res.status(404).json({ message: "User not found." });
    }
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Failed to delete user." });
  }
};

export const createStudentAdmin = async (req, res) => {
  const {
    name,
    email,
    phone,
    dob,
    enrollment_year,
    department_id,
    address,
    student_id,
    program,
    current_year,
    current_semester,
    cgpa,
    credits_completed,
    academic_status,
    advisor_name,
    grade_history,
  } = req.body;

  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const user = await User.create({ name, email, password: hashedPassword, role: "student" });

    await StudentProfile.create({
      user_id: user.id,
      phone,
      dob,
      enrollment_year,
      department_id,
      address,
      student_id,
      program,
      current_year,
      current_semester,
      cgpa,
      credits_completed,
      academic_status,
      advisor_name,
      grade_history,
    });

    const createdStudent = await User.findByPk(user.id, {
      include: [{ model: StudentProfile, include: [Department] }],
    });

    try {
      await sendEmail(
        email,
        "Welcome to DMU Service Hub",
        `Hello ${name},\n\nYour student account has been created. Use the following temporary password to log in: ${tempPassword}\n\nPlease reset your password after logging in.\n\nBest regards,\nDMU Service Hub`
      );
    } catch (emailError) {
      console.error("Failed to send new student email:", emailError);
    }

    res.status(201).json({
      user: createdStudent,
      studentProfile: createdStudent.StudentProfile,
      tempPassword,
    });
  } catch (error) {
    console.error("Error creating student for admin:", error);
    res.status(500).json({ message: "Failed to create student due to server error." });
  }
};

export const getStudentByIdAdmin = async (req, res) => {
  const studentId = req.params.id;
  try {
    const student = await User.findByPk(studentId, {
      include: [{ model: StudentProfile, include: [Department] }],
    });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    console.error("Error fetching student by ID for admin:", error);
    res.status(500).json({ message: "Failed to fetch student due to server error." });
  }
};

export const updateStudentAdmin = async (req, res) => {
  const studentId = req.params.id;
  const {
    name,
    email,
    phone,
    dob,
    enrollment_year,
    department_id,
    address,
    student_id,
    program,
    current_year,
    current_semester,
    cgpa,
    credits_completed,
    academic_status,
    advisor_name,
    grade_history,
  } = req.body;

  try {
    const student = await User.findByPk(studentId, {
      include: [{ model: StudentProfile }],
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Update User model fields
    await student.update({ name, email: email ?? student.email });

    // Update or create StudentProfile model fields
    let studentProfile = student.StudentProfile;
    if (studentProfile) {
      await studentProfile.update({
        phone,
        dob,
        enrollment_year,
        department_id,
        address,
        student_id,
        program,
        current_year,
        current_semester,
        cgpa,
        credits_completed,
        academic_status,
        advisor_name,
        grade_history,
      });
    } else {
      // If no student profile exists, create one
      studentProfile = await StudentProfile.create({
        user_id: student.id,
        phone,
        dob,
        enrollment_year,
        department_id,
        address,
        student_id,
        program,
        current_year,
        current_semester,
        cgpa,
        credits_completed,
        academic_status,
        advisor_name,
        grade_history,
      });
    }

    // Fetch updated student with profile and department for response
    const updatedStudent = await User.findByPk(studentId, {
      include: [{ model: StudentProfile, include: [Department] }],
    });

    res.json({ user: updatedStudent, studentProfile: updatedStudent.StudentProfile });
  } catch (error) {
    console.error("Error updating student for admin:", error);
    res.status(500).json({ message: "Failed to update student due to server error." });
  }
};

// Finance Officer Payment Verification
export const verifyPayment = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { paymentVerified, verificationNotes } = req.body;
    
    // Only finance officers can verify payments
    if (req.user.role !== 'finance_officer' && req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Only finance officers can verify payments" });
    }

    const request = await Request.findByPk(requestId, {
      include: [User, RequestType, Department]
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!request.payment_required) {
      return res.status(400).json({ message: "This request does not require payment" });
    }

    // Handle payment verification through workflow engine
    await WorkflowEngine.handlePaymentVerification(request, req.user, paymentVerified);

    // Add verification notes if provided
    if (verificationNotes) {
      await request.update({
        notes: (request.notes || '') + `\n[FINANCE VERIFICATION] ${verificationNotes}`
      });
    }

    // Reload request with updated data
    await request.reload({
      include: [User, RequestType, Department]
    });

    res.json({
      success: true,
      message: paymentVerified ? "Payment verified successfully" : "Payment verification failed",
      request: request,
      pickupId: request.pickup_id
    });

  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ 
      message: "Failed to verify payment", 
      error: error.message 
    });
  }
};

// Generate Pickup ID for completed requests
export const generatePickupId = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    const request = await Request.findByPk(requestId, {
      include: [User, RequestType, Department]
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.pickup_id) {
      return res.json({ 
        message: "Pickup ID already exists", 
        pickupId: request.pickup_id 
      });
    }

    const pickupId = await WorkflowEngine.generatePickupId(request);
    
    await request.update({ 
      pickup_id: pickupId,
      status: 'ready_for_pickup'
    });

    res.json({
      success: true,
      message: "Pickup ID generated successfully",
      pickupId: pickupId
    });

  } catch (error) {
    console.error("Pickup ID generation error:", error);
    res.status(500).json({ 
      message: "Failed to generate pickup ID", 
      error: error.message 
    });
  }
};

// Advance workflow to next role
export const advanceWorkflow = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    const request = await Request.findByPk(requestId, {
      include: [User, RequestType, Department]
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!request.workflow_roles || request.workflow_roles.length === 0) {
      return res.status(400).json({ message: "This request does not have a multi-role workflow" });
    }

    if (request.workflow_completed) {
      return res.status(400).json({ message: "Workflow is already completed" });
    }

    // Advance to next role in workflow
    await WorkflowEngine.advanceWorkflow(request, req.user);

    // Reload request with updated data
    await request.reload({
      include: [User, RequestType, Department]
    });

    res.json({
      success: true,
      message: "Workflow advanced successfully",
      request: request,
      currentStep: request.current_workflow_step,
      totalSteps: request.workflow_roles.length,
      nextRole: request.workflow_roles[request.current_workflow_step],
      completed: request.workflow_completed
    });

  } catch (error) {
    console.error("Workflow advancement error:", error);
    res.status(500).json({ 
      message: "Failed to advance workflow", 
      error: error.message 
    });
  }
};

// Get workflow status for a request
export const getWorkflowStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    
    const request = await Request.findByPk(requestId, {
      include: [User, RequestType, Department]
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    const workflowStatus = {
      hasWorkflow: request.workflow_roles && request.workflow_roles.length > 0,
      roles: request.workflow_roles || [],
      currentStep: request.current_workflow_step || 0,
      history: request.workflow_history || [],
      completed: request.workflow_completed || false,
      currentRole: request.workflow_roles ? request.workflow_roles[request.current_workflow_step] : null,
      nextRole: request.workflow_roles && request.current_workflow_step < request.workflow_roles.length - 1 
        ? request.workflow_roles[request.current_workflow_step + 1] 
        : null
    };

    res.json(workflowStatus);

  } catch (error) {
    console.error("Get workflow status error:", error);
    res.status(500).json({ 
      message: "Failed to get workflow status", 
      error: error.message 
    });
  }
};