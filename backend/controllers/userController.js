
import User from "../models/User.js";
import Notification from "../models/Notification.js";

export const getProfile = async (req, res) => {
  const u = await User.findByPk(req.user.id, { attributes: ["id","name","email","role","createdAt"] });
  res.json(u);
};

export const updateProfile = async (req, res) => {
  const { name } = req.body;
  await User.update({ name }, { where: { id: req.user.id } });
  const updated = await User.findByPk(req.user.id, { attributes: ["id","name","email","role"] });
  res.json(updated);
};

export const getNotifications = async (req, res) => {
  const notes = await Notification.findAll({ where: { userId: req.user.id }, order: [["createdAt","DESC"]] });
  res.json(notes);
};
