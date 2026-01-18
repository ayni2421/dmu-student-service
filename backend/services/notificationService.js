import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { emitToAdmins, emitToUser } from "./socketService.js";

const serialize = (notification) => notification?.toJSON?.() ?? notification;

export const createNotificationForUser = async ({
  userId,
  title,
  message,
  type,
  link,
  metadata,
}) => {
  if (!userId || !message) {
    return null;
  }

  const notification = await Notification.create({
    userId,
    title: title || null,
    message,
    type: type || null,
    link: link || null,
    metadata: metadata ?? null,
  });

  const payload = serialize(notification);
  emitToUser(userId, "notification:new", payload);
  return payload;
};

export const broadcastNotificationToAdmins = async ({
  title,
  message,
  type,
  link,
  metadata,
}) => {
  const admins = await User.findAll({
    where: { role: "admin" },
    attributes: ["id"],
  });

  if (!admins.length) {
    return [];
  }

  const notifications = await Promise.all(
    admins.map(async ({ id }) => {
      const notification = await Notification.create({
        userId: id,
        title: title || null,
        message,
        type: type || null,
        link: link || null,
        metadata: metadata ?? null,
      });
      const payload = serialize(notification);
      emitToUser(id, "notification:new", payload);
      return payload;
    })
  );

  emitToAdmins("notification:admin-broadcast", notifications);
  return notifications;
};

