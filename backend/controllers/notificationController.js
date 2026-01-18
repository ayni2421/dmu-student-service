import Notification from "../models/Notification.js";
import {
  createNotificationForUser,
  broadcastNotificationToAdmins,
} from "../services/notificationService.js";
import { emitToUser } from "../services/socketService.js";

// 🟢 Create a notification
export const createNotification = async (req, res) => {
  try {
    const {
      userId,
      title,
      message,
      type,
      link,
      metadata,
      broadcastAdmins = false,
    } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Notification message is required." });
    }

    if (broadcastAdmins) {
      const payload = await broadcastNotificationToAdmins({
        title,
        message,
        type,
        link,
        metadata,
      });
      return res.status(201).json(payload);
    }

    const targetUserId = userId || req.user.id;
    const notification = await createNotificationForUser({
      userId: targetUserId,
      title,
      message,
      type,
      link,
      metadata,
    });

    res.status(201).json(notification);
  } catch (err) {
    console.error("Failed to create notification:", err);
    res.status(500).json({ error: "Failed to create notification" });
  }
};

// 🟢 Mark a single notification as read
export const markRead = async (req, res) => {
  try {
    const id = req.params.id;
    const notification = await Notification.findOne({
      where: { id, userId: req.user.id },
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.update({ read: true });
    emitToUser(req.user.id, "notification:updated", notification.toJSON());

    res.json(notification);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
};

// 🟢 Mark all notifications as read
export const markAllRead = async (req, res) => {
  try {
    const [updatedCount] = await Notification.update(
      { read: true },
      { where: { userId: req.user.id, read: false } } // ✅ use userId
    );
    emitToUser(req.user.id, "notification:all-read", { read: true });
    res.json({ ok: true, count: updatedCount, message: "All notifications marked as read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark all as read" });
  }
};

// 🟢 Get all notifications for logged-in user
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id }, 
      order: [["createdAt", "DESC"]],
    });
    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
};
