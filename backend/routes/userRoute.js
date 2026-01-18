import express from "express";
import User from "../models/User.js";
import { authMiddleware, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only admins can fetch all students
router.get("/students", authMiddleware, adminOnly, async (req, res) => {
  try {
    const students = await User.findAll({
      where: { role: "student" },
      attributes: ["id", "name", "email"],
    });
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

export default router;
