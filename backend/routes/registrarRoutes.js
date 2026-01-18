import express from 'express';
import { authMiddleware, adminOnly } from '../middleware/authMiddleware.js';
import { createRegistrar, getRegistrars, getRegistrarById, updateRegistrar, deleteRegistrar } from '../controllers/registrarController.js';

const router = express.Router();

router.route('/')
  .post(authMiddleware, adminOnly, createRegistrar)
  .get(getRegistrars);

router.route('/:id')
  .get(authMiddleware, getRegistrarById)
  .put(authMiddleware, adminOnly, updateRegistrar)
  .delete(authMiddleware, adminOnly, deleteRegistrar);

export default router;
