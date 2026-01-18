import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createNotification,
  markRead,
  markAllRead,
  getNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

// Get all notifications
router.get("/", authMiddleware, getNotifications);

// Create a new notification
router.post("/", authMiddleware, createNotification);

// Mark a single notification as read
router.put("/:id/mark-read", authMiddleware, markRead);

// Mark all notifications as read
router.put("/mark-read", authMiddleware, markAllRead);

export default router;
