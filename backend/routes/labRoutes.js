import express from 'express';
import { authMiddleware, adminOnly } from '../middleware/authMiddleware.js';
import { createLab, getLabs, getLabById, updateLab, deleteLab } from '../controllers/labController.js';

const router = express.Router();

router.route('/')
  .post(authMiddleware, adminOnly, createLab)
  .get(getLabs);

router.route('/:id')
  .get(authMiddleware, getLabById)
  .put(authMiddleware, adminOnly, updateLab)
  .delete(authMiddleware, adminOnly, deleteLab);

export default router;
