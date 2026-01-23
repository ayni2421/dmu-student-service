import express from "express";
import { body } from "express-validator";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getStudentProfile,
  updateStudentProfile,
  getAcademicSummary,
  buildAcademicSnapshot,
} from "../controllers/studentController.js";
import Request from "../models/Request.js";
import RequestType from "../models/RequestType.js";
import Department from "../models/Department.js";
import StudentProfile from "../models/StudentProfile.js";
import { validate } from "../middleware/validate.js";
import { broadcastNotificationToAdmins } from "../services/notificationService.js";
import { uploadMultiple } from "../middleware/fileUpload.js";
import WorkflowEngine from "../services/workflowService.js";

const router = express.Router();

// ✅ All student routes require authentication
router.use(authMiddleware);

/* ============================
   🎓 STUDENT PROFILE ROUTES
============================ */

// 🟢 Get student profile
router.get("/profile", getStudentProfile);

// 🟢 Update or create student profile
router.put(
  "/profile",
  [
    body("phone").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 20 }).withMessage("phone must be a string up to 20 characters"),
    body("dob").optional({ nullable: true, checkFalsy: true }).isISO8601().toDate().withMessage("dob must be a valid date (YYYY-MM-DD)"),
    body("enrollment_year")
      .optional({ nullable: true, checkFalsy: true })
      .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
      .withMessage("enrollment_year must be a valid year"),
    body("enrollmentYear")
      .optional({ nullable: true, checkFalsy: true })
      .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
      .withMessage("enrollmentYear must be a valid year"),
    body("address").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 500 }).withMessage("address must be text up to 500 characters"),
    body("department_id").optional({ nullable: true, checkFalsy: true }).isInt().withMessage("department_id must be an integer"),
    body("departmentId").optional({ nullable: true, checkFalsy: true }).isInt().withMessage("departmentId must be an integer"),
    body("student_id").optional({ nullable: true, checkFalsy: true }).isString().isLength({ min: 5, max: 32 }).withMessage("student_id must be 5-32 characters"),
    body("studentId").optional({ nullable: true, checkFalsy: true }).isString().isLength({ min: 5, max: 32 }).withMessage("studentId must be 5-32 characters"),
    body("program").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 120 }).withMessage("program must be text up to 120 characters"),
    body("current_year").optional({ nullable: true, checkFalsy: true }).isInt({ min: 1, max: 6 }).withMessage("current_year must be between 1 and 6"),
    body("currentYear").optional({ nullable: true, checkFalsy: true }).isInt({ min: 1, max: 6 }).withMessage("currentYear must be between 1 and 6"),
    body("current_semester").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 50 }).withMessage("current_semester must be less than 50 characters"),
    body("currentSemester").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 50 }).withMessage("currentSemester must be less than 50 characters"),
    body("cgpa").optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0, max: 4 }).withMessage("cgpa must be a number between 0 and 4"),
    body("credits_completed").optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 300 }).withMessage("credits_completed must be between 0 and 300"),
    body("creditsCompleted").optional({ nullable: true, checkFalsy: true }).isInt({ min: 0, max: 300 }).withMessage("creditsCompleted must be between 0 and 300"),
    body("academic_status").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 100 }).withMessage("academic_status must be less than 100 characters"),
    body("academicStatus").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 100 }).withMessage("academicStatus must be less than 100 characters"),
    body("advisor_name").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 120 }).withMessage("advisor_name must be less than 120 characters"),
    body("advisorName").optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 120 }).withMessage("advisorName must be less than 120 characters"),
    body("grade_history").optional({ nullable: true, checkFalsy: true }).custom((value) => {
      if (!value) return true;
      if (Array.isArray(value)) return true;
      try {
        JSON.parse(value);
        return true;
      } catch {
        throw new Error("grade_history must be valid JSON or array");
      }
    }),
    body("gradeHistory").optional({ nullable: true, checkFalsy: true }).custom((value) => {
      if (!value) return true;
      if (Array.isArray(value)) return true;
      try {
        JSON.parse(value);
        return true;
      } catch {
        throw new Error("gradeHistory must be valid JSON or array");
      }
    }),
  ],
  validate,
  updateStudentProfile
);

// 🟢 Academic summary (auto-fill for forms)
router.get("/academic-summary", getAcademicSummary);

/* ============================
   📩 REQUEST ROUTES
============================ */

// 🟢 Create new request with file upload support
router.post(
  "/requests",
  uploadMultiple,
  async (req, res) => {
    try {
      const {
        typeId,
        departmentId,
        type_id: snakeTypeId,
        department_id: snakeDepartmentId,
        customTypeName,
        description,
        priority = "normal",
        phone,
        requestData, // JSON string for request-specific data
      } = req.body;
      const resolvedTypeId = snakeTypeId ?? typeId;
      const resolvedDepartmentId = snakeDepartmentId ?? departmentId;
      const resolvedCustomTypeName = customTypeName?.trim() || null;

      // Basic validation
      if (!resolvedTypeId && !resolvedCustomTypeName) {
        return res.status(400).json({ message: "Either request type (from list) or custom request type name is required" });
      }

      if (!resolvedDepartmentId) {
        return res.status(400).json({ message: "Department is required" });
      }

      if (!description || description.trim().length === 0) {
        return res.status(400).json({ message: "Description is required" });
      }

      if (resolvedCustomTypeName && (resolvedCustomTypeName.length < 3 || resolvedCustomTypeName.length > 100)) {
        return res.status(400).json({ message: "Custom request type name must be between 3 and 100 characters" });
      }

      if (priority && !["urgent", "normal", "low"].includes(priority)) {
        return res.status(400).json({ message: "Priority must be urgent, normal, or low" });
      }

      if (phone && phone.length > 20) {
        return res.status(400).json({ message: "Phone number must be less than 20 characters" });
      }

      // If both are provided, prefer customTypeName
      const useCustomType = !!resolvedCustomTypeName;

      // Handle file uploads
      console.log("Files received:", req.files);
      const attachments = [];
      if (req.files && req.files.length > 0) {
        console.log(`Processing ${req.files.length} files`);
        req.files.forEach((file, index) => {
          console.log(`File ${index + 1}:`, {
            filename: file.filename,
            originalname: file.originalname,
            size: file.size,
            mimetype: file.mimetype,
            path: file.path
          });
          attachments.push({
            filename: file.filename,
            originalName: file.originalname,
            path: `/api/uploads/requests/${file.filename}`,
            size: file.size,
            mimetype: file.mimetype,
          });
        });
        console.log("Final attachments array:", attachments);
      } else {
        console.log("No files received in req.files");
      }

      // Parse request-specific data if provided
      let parsedRequestData = {};
      if (requestData) {
        try {
          parsedRequestData = typeof requestData === "string" ? JSON.parse(requestData) : requestData;
        } catch (e) {
          console.error("Error parsing requestData:", e);
        }
      }

      const studentProfile = await StudentProfile.findOne({
        where: { user_id: req.user.id },
        include: [Department],
      });
      const studentSnapshot = buildAcademicSnapshot(req.user, studentProfile);

      // Determine payment defaults
      let payment_required = false;
      let fee_amount = null;
      let payment_status = "not_required";
      let payment_instructions = null;

      let resolvedRequestType = null;
      if (!useCustomType && resolvedTypeId) {
        resolvedRequestType = await RequestType.findByPk(resolvedTypeId);
        if (resolvedRequestType) {
          payment_required = Boolean(resolvedRequestType.payment_required);
          fee_amount = resolvedRequestType.fee_amount;
          payment_instructions = resolvedRequestType.fee_description;
          payment_status = payment_required ? "pending" : "not_required";
        }
      }

      const newRequest = await Request.create({
        type_id: useCustomType ? null : resolvedTypeId, // null if using custom type
        custom_type_name: useCustomType ? resolvedCustomTypeName : null,
        department_id: resolvedDepartmentId,
        description,
        priority: priority || "normal",
        phone: phone || null,
        attachments: attachments.length > 0 ? attachments : [],
        request_data: parsedRequestData,
        user_id: req.user.id,
        status: "pending",
        student_snapshot: studentSnapshot,
        payment_required,
        fee_amount,
        payment_status,
        payment_instructions,
      });

      console.log("Request created with ID:", newRequest.id);
      console.log("Request attachments saved:", newRequest.attachments);

      const requestTypeName = useCustomType ? resolvedCustomTypeName : (await RequestType.findByPk(resolvedTypeId))?.name || "Unknown";
      
      // Use workflow engine to route and assign the request
      try {
        const routingResult = await WorkflowEngine.routeRequest(newRequest.id);
        console.log("Request routed successfully:", routingResult);
      } catch (workflowError) {
        console.error("Workflow routing failed:", workflowError);
        // Fallback: notify admins manually
        await broadcastNotificationToAdmins({
          title: "New Student Request (Manual Routing)",
          message: `${req.user.name} submitted a new ${priority === "urgent" ? "URGENT" : ""} request: ${requestTypeName}. Manual assignment required.`,
          type: "request_created",
          link: `/all-requests?highlight=${newRequest.id}`,
          metadata: {
            requestId: newRequest.id,
            studentId: req.user.id,
            typeId: resolvedTypeId,
            customTypeName: resolvedCustomTypeName,
            departmentId: resolvedDepartmentId,
            priority: priority,
          },
        });
      }

      // Reload request with associations (RequestType may be null for custom types)
      const requestWithAssociations = await Request.findByPk(newRequest.id, {
        include: [
          { model: RequestType, required: false }, // Make optional for custom types
          Department,
        ],
      });

      res.status(201).json(requestWithAssociations);
    } catch (err) {
      console.error("Error creating request:", err);
      res.status(500).json({ message: "Failed to create request", error: err.message });
    }
  }
);

// 🟢 Get student's own requests
router.get("/requests", async (req, res) => {
  try {
    const requests = await Request.findAll({
      where: { user_id: req.user.id },
      include: [
        { model: RequestType, attributes: ["id", "name"], required: false }, // Optional for custom types
        { model: Department, attributes: ["id", "name"] },
      ],
      order: [["createdAt", "DESC"]],
    });
    res.json(requests);
  } catch (err) {
    console.error("Error fetching requests:", err);
    res.status(500).json({ message: "Failed to fetch requests" });
  }
});

// 🟢 Get single request by ID
router.get("/requests/:id", async (req, res) => {
  try {
    const requestId = parseInt(req.params.id, 10);
    if (isNaN(requestId)) {
      return res.status(400).json({ message: "Invalid request ID provided." });
    }
    const request = await Request.findOne({
      where: { id: requestId, user_id: req.user.id },
      attributes: [
        'id', 'description', 'status', 'notes', 'assigned_to', 'updated_by', 'priority',
        'phone', 'attachments', 'request_data', 'student_snapshot', 'custom_type_name',
        'payment_required', 'fee_amount', 'payment_status', 'payment_instructions',
        'user_id', 'type_id', 'department_id', 'createdAt', 'updatedAt'
      ],
      include: [
        { model: RequestType, attributes: ["id", "name"], required: false }, // Optional for custom types
        { model: Department, attributes: ["id", "name"] },
      ],
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
  } catch (err) {
    console.error("Error fetching single request:", err);
    res.status(500).json({ message: "Failed to fetch request" });
  }
});

export default router;
