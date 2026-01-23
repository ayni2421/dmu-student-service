import express from 'express';
import { authMiddleware, adminOnly } from '../middleware/authMiddleware.js';
import {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} from '../controllers/departmentController.js';

const router = express.Router();

// Department routes
router.route('/')
  .post(authMiddleware, adminOnly, createDepartment)
  .get(getDepartments);

router.route('/:id')
  .get(authMiddleware, getDepartmentById)
  .put(authMiddleware, adminOnly, updateDepartment)
  .delete(authMiddleware, adminOnly, deleteDepartment);

export default router;