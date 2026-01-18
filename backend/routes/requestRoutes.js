import express from "express";
import { body } from "express-validator";
import { getMyRequests, getRequestTypes, submitRequest } from "../controllers/requestController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();
router.get("/my", authMiddleware, getMyRequests);
router.get("/types", authMiddleware, getRequestTypes);
router.post(
  "/",
  authMiddleware,
  [
    body("type_id").optional().isInt().withMessage("type_id must be an integer"),
    body("typeId").optional().isInt().withMessage("typeId must be an integer"),
    body("department_id").optional().isInt().withMessage("department_id must be an integer"),
    body("departmentId").optional().isInt().withMessage("departmentId must be an integer"),
    body("description").optional().isString().isLength({ max: 1000 }).withMessage("description must be text up to 1000 characters"),
  ],
  validate,
  submitRequest
);
export default router;
