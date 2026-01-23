import express from "express";
import { body } from "express-validator";
import { authMiddleware, canManageRequests, canApprovePayments, canManageUsers, canManageStudents, roleGuard } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Request from "../models/Request.js";
import RequestType from "../models/RequestType.js";
import { validate } from "../middleware/validate.js";
import {
  updateRequestAdmin,
  deleteUser,
  getStudentByIdAdmin,
  updateStudentAdmin,
  createStudentAdmin,
  getAllRequests,
  getAllPayments,
  verifyPayment,
  generatePickupId,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(authMiddleware); // Authentication required for all admin routes
// Note: Each route has its own specific permission guards

// Get all students (admin, registrar, student_affairs, hr_staff)
router.get("/students", canManageStudents, async (req, res) => {
  const students = await User.findAll({
    where: { role: "student" },
    include: [{ model: StudentProfile, include: [Department] }],
    order: [["createdAt", "DESC"]],
  });
  res.json(students);
});

// Create a new student
router.post(
  "/students",
  [
    body("name").isString().isLength({ min: 1 }).withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").optional().isString(),
    body("dob").optional().isISO8601().toDate().withMessage("dob must be a valid date"),
    body("enrollment_year").optional().isInt().withMessage("enrollment_year must be an integer"),
    body("department_id").optional().isInt().withMessage("department_id must be an integer"),
    body("address").optional().isString(),
  ],
  validate,
  createStudentAdmin
);

// Get a single student by ID
router.get("/students/:id", getStudentByIdAdmin);

// Update a student's profile by ID
router.put("/students/:id", 
  [
    body("name").optional().isString().isLength({ min: 1 }),
    body("phone").optional().isString(),
    body("dob").optional().isISO8601().toDate(),
    body("enrollment_year").optional().isInt(),
    body("department_id").optional().isInt(),
    body("address").optional().isString(),
  ],
  validate,
  updateStudentAdmin
);

// Get all requests (registrar, student_affairs, department_head, admin)
router.get("/requests", canManageRequests, getAllRequests);

// Get a single request by ID (for staff viewing request details)
router.get("/requests/:id", canManageRequests, async (req, res) => {
  try {
    const request = await Request.findByPk(req.params.id, {
      include: [
        User,
        { model: RequestType, required: false },
        Department
      ]
    });
    
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    
    res.json(request);
  } catch (error) {
    console.error("Error fetching request:", error);
    res.status(500).json({ message: "Failed to fetch request" });
  }
});

// Get all payments (finance_officer, admin, superadmin only)
router.get("/payments", canApprovePayments, getAllPayments);

// Delete a student user
router.delete("/students/:id", deleteUser);

// Update a request (status/notes/assigned_to/payment)
router.put(
  "/requests/:id",
  [
    body("status").optional().isString().isLength({ max: 50 }),
    body("notes").optional().isString(),
    body("assigned_to").optional({ nullable: true }).custom((value) => {
      // Allow null, undefined, empty string, or valid integer
      if (value === null || value === undefined || value === "" || value === "null") {
        return true;
      }
      const numValue = Number(value);
      if (!Number.isInteger(numValue) || numValue < 1) {
        throw new Error("assigned_to must be a valid positive integer or null");
      }
      return true;
    }),
    body("payment_required").optional().isBoolean(),
    body("fee_amount").optional({ nullable: true }).custom((value) => {
      // Allow null, undefined, or valid positive number
      if (value === null || value === undefined || value === "" || value === "null") {
        return true;
      }
      const numValue = Number(value);
      if (isNaN(numValue) || numValue < 0) {
        throw new Error("fee_amount must be a positive number or null");
      }
      return true;
    }),
    body("payment_instructions").optional({ nullable: true }).custom((value) => {
      // Allow null, undefined, empty string, or valid string up to 2000 chars
      if (value === null || value === undefined || value === "" || value === "null") {
        return true;
      }
      if (typeof value !== "string" || value.length > 2000) {
        throw new Error("payment_instructions must be a string less than 2000 characters");
      }
      return true;
    }),
  ],
  validate,
  updateRequestAdmin
);

// Get departments (admin only)
router.get("/departments", roleGuard('superadmin', 'admin'), async (req, res) => {
  const departments = await Department.findAll({ order: [["name", "ASC"]] });
  res.json(departments);
});

// Add department (admin only)
router.post("/departments", 
  [
    body("name").isString().isLength({ min: 1 }).withMessage("Department name is required"),
  ],
  validate,
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied - admin only" });
    }
    next();
  },
  async (req, res) => {
    try {
      const { name } = req.body;
      const department = await Department.create({ name });
      res.status(201).json(department);
    } catch (error) {
      console.error("Error creating department:", error);
      res.status(500).json({ message: "Failed to create department" });
    }
  }
);

// Update department (admin only)
router.put("/departments/:id", 
  [
    body("name").isString().isLength({ min: 1 }).withMessage("Department name is required"),
  ],
  validate,
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied - admin only" });
    }
    next();
  },
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;
      
      const department = await Department.findByPk(id);
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      await department.update({ name });
      res.json(department);
    } catch (error) {
      console.error("Error updating department:", error);
      res.status(500).json({ message: "Failed to update department" });
    }
  }
);

// Delete department (admin only)
router.delete("/departments/:id", 
  (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied - admin only" });
    }
    next();
  },
  async (req, res) => {
    try {
      const { id } = req.params;
      
      const department = await Department.findByPk(id);
      if (!department) {
        return res.status(404).json({ message: "Department not found" });
      }
      
      await department.destroy();
      res.json({ message: "Department deleted successfully" });
    } catch (error) {
      console.error("Error deleting department:", error);
      res.status(500).json({ message: "Failed to delete department" });
    }
  }
);

// Finance Officer Payment Verification
router.put("/requests/:requestId/verify-payment", 
  canApprovePayments,
  [
    body("paymentVerified").isBoolean().withMessage("paymentVerified must be a boolean"),
    body("verificationNotes").optional().isString().withMessage("verificationNotes must be a string"),
  ],
  validate,
  verifyPayment
);

// Generate Pickup ID
router.post("/requests/:requestId/generate-pickup-id", canManageRequests, generatePickupId);

// Workflow Management
router.post("/requests/:requestId/advance-workflow", 
  canManageRequests,
  [
    body("notes").optional().isString().withMessage("notes must be a string"),
  ],
  validate,
  async (req, res, next) => {
    // Import here to avoid circular dependency
    const { advanceWorkflow } = await import("../controllers/adminController.js");
    advanceWorkflow(req, res, next);
  }
);

router.get("/requests/:requestId/workflow-status", canManageRequests, async (req, res, next) => {
  // Import here to avoid circular dependency
  const { getWorkflowStatus } = await import("../controllers/adminController.js");
  getWorkflowStatus(req, res, next);
});

export default router;
