// backend/routes/requestTypeRoutes.js
import express from "express";
import { listRequestTypes } from "../controllers/requestTypeController.js";

const router = express.Router();

// ✅ GET all request types (used by frontend RequestForm)
router.get("/", listRequestTypes);

export default router;
