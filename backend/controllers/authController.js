import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import StudentProfile from "../models/StudentProfile.js";
import Department from "../models/Department.js";
import { sendEmail } from "../services/emailService.js";
import { buildAcademicSnapshot } from "./studentController.js";

// 🟢 Register new user
export const register = async (req, res) => {
  try {
    console.log("Registration attempt:", { name: req.body.name, email: req.body.email });

    const { name, email, password } = req.body;

    // Check for existing user
    const existing = await User.findOne({ where: { email } });
    console.log("Existing user check:", existing ? "User exists" : "User available");

    if (existing) return res.status(400).json({ message: "Email already registered" });

    console.log("Hashing password...");
    const hashed = await bcrypt.hash(password, 10);
    console.log("Password hashed, creating user...");

    const user = await User.create({ name, email, password: hashed, role: "student" });
    console.log("User created successfully:", { id: user.id, email: user.email, role: user.role });

    // issue email verification token
    try {
      const verifyToken = crypto.randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 hours
      await EmailVerificationToken.create({ user_id: user.id, token: verifyToken, expires_at: expires });
      const verifyUrl = `${process.env.CLIENT_ORIGIN || "http://localhost:5173"}/verify-email?token=${verifyToken}`;

      // Try to send email, but don't fail registration if email fails
      try {
        await sendEmail(email, "Verify your email", `Click to verify your email: ${verifyUrl}`);
        console.log("Verification email sent to:", email);
      } catch (emailError) {
        console.warn("Email sending failed, but registration successful:", emailError.message);
        // Continue with registration even if email fails
      }
    } catch (tokenError) {
      console.error("Token creation failed:", tokenError);
      // For now, continue without email verification
    }

    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    console.error("Error in register:", err);
    console.error("Error details:", err.message);
    console.error("Error stack:", err.stack);
    res.status(500).json({ message: "Failed to register", error: err.message });
  }
};

// 🟢 Login existing user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    let academicSnapshot = {};
    try {
      const profile = await StudentProfile.findOne({
        where: { user_id: user.id },
        include: [Department],
      });
      academicSnapshot = buildAcademicSnapshot(user, profile);
    } catch (snapshotErr) {
      console.warn("Failed to build academic snapshot during login:", snapshotErr.message);
      academicSnapshot = {};
    }

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        studentId: academicSnapshot.studentId || null,
        departmentName: academicSnapshot.department || null,
        academicSnapshot,
      },
    });
  } catch (err) {
    console.error("Error in login:", err);
    res.status(500).json({ message: "Failed to login" });
  }
};

// 🟢 Verify email
export const verifyEmail = async (req, res) => {
  const { token } = req.query;
  const row = await EmailVerificationToken.findOne({ where: { token, used: false } });
  if (!row || new Date(row.expires_at) < new Date()) {
    return res.status(400).json({ message: "Invalid or expired token" });
  }

  const user = await User.findByPk(row.user_id);
  if (!user) return res.status(400).json({ message: "Invalid token" });

  await user.update({ emailVerified: true });
  await row.update({ used: true });

  res.json({ message: "Email verified" });
};
// 🟢 (Optional) Get current user info
export const me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "role"],
    });
    res.json(user);
  } catch (err) {
    console.error("Error in me:", err);
    res.status(500).json({ message: "Failed to get user info" });
  }
};

// 🟢 Request password reset
export const requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });
  // Always respond success to avoid user enumeration
  if (!user) return res.json({ message: "If the email exists, a reset link was sent" });

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes
  await PasswordResetToken.create({ user_id: user.id, token, expires_at: expires });

  const resetUrl = `${process.env.CLIENT_ORIGIN || "http://localhost:5173"}/reset-password?token=${token}`;
  await sendEmail(user.email, "Reset your password", `Use this link to reset your password: ${resetUrl}`);

  res.json({ message: "If the email exists, a reset link was sent" });
};

// 🟢 Reset password
export const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  const row = await PasswordResetToken.findOne({ where: { token, used: false } });
  if (!row || new Date(row.expires_at) < new Date()) {
    return res.status(400).json({ message: "Invalid or expired token" });
  }

  const user = await User.findByPk(row.user_id);
  if (!user) return res.status(400).json({ message: "Invalid token" });

  const hashed = await bcrypt.hash(password, 10);
  await user.update({ password: hashed });
  await row.update({ used: true });

  res.json({ message: "Password updated" });
};
