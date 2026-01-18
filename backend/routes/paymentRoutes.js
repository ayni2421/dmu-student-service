import express from "express";
import { body } from "express-validator";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import Payment from "../models/Payment.js";
import Request from "../models/Request.js";
import User from "../models/User.js";
import { uploadPaymentProof } from "../middleware/paymentUpload.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const paymentMethods = ["credit_card", "mobile_money", "bank_transfer", "cash", "other"];

const handleProofUpload = (req, res, next) => {
  const uploader = uploadPaymentProof.single("proof");
  uploader(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || "Failed to upload payment proof" });
    }
    next();
  });
};

router.use(authMiddleware);

router.get("/request/:requestId", async (req, res) => {
  try {
    const { requestId } = req.params;
    const request = await Request.findByPk(requestId, { include: [User] });
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    if (request.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const payment = await Payment.findOne({
      where: { request_id: requestId },
      include: [{ model: User, attributes: ["id", "name", "email"] }],
    });

    res.json(payment || null);
  } catch (error) {
    console.error("Error fetching payment:", error);
    res.status(500).json({ message: "Failed to fetch payment" });
  }
});

router.post(
  "/initiate",
  [
    body("request_id").isInt().withMessage("request_id is required"),
    body("payment_method").isIn(paymentMethods).withMessage("Invalid payment method"),
    body("amount").isFloat({ min: 0.01 }).withMessage("Amount must be greater than 0"),
  ],
  validate,
  async (req, res) => {
    try {
      const { request_id, payment_method, amount, metadata } = req.body;
      const request = await Request.findByPk(request_id);

      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      if (request.user_id !== req.user.id) {
        return res.status(403).json({ message: "You can only pay for your own requests" });
      }
      if (!request.payment_required) {
        return res.status(400).json({ message: "This request does not require payment" });
      }
      if (["paid", "verified"].includes(request.payment_status)) {
        return res.status(400).json({ message: "Payment already completed for this request" });
      }

      const existingPayment = await Payment.findOne({ where: { request_id } });
      if (existingPayment && ["pending", "processing"].includes(existingPayment.payment_status)) {
        return res.status(400).json({ message: "Payment is already in progress" });
      }

      const payment_reference = `PAY-${Date.now()}-${req.user.id}`;
      const payment = await Payment.create({
        user_id: req.user.id,
        request_id,
        amount,
        payment_method,
        payment_status: "pending",
        payment_reference,
        metadata: metadata || {},
      });

      await request.update({ payment_status: "pending" });

      res.status(201).json({ message: "Payment initiated", payment, payment_reference });
    } catch (error) {
      console.error("Error initiating payment:", error);
      res.status(500).json({ message: "Failed to initiate payment" });
    }
  }
);

router.post(
  "/proof",
  handleProofUpload,
  [body("payment_id").isInt().withMessage("payment_id is required")],
  validate,
  async (req, res) => {
    try {
      const { payment_id, notes } = req.body;
      const payment = await Payment.findByPk(payment_id);

      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      if (payment.user_id !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      const request = await Request.findByPk(payment.request_id);
      if (!request) {
        return res.status(404).json({ message: "Related request not found" });
      }

      const proof = req.file
        ? {
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: `/api/uploads/payments/${req.file.filename}`,
            size: req.file.size,
            mimetype: req.file.mimetype,
          }
        : payment.payment_proof;

      await payment.update({
        payment_proof: proof,
        payment_status: "processing",
        notes: notes || payment.notes,
      });

      await request.update({ payment_status: "pending" });

      res.json({ message: "Payment proof uploaded", payment });
    } catch (error) {
      console.error("Error uploading payment proof:", error);
      res.status(500).json({ message: "Failed to upload payment proof" });
    }
  }
);

router.post(
  "/verify/:paymentId",
  adminMiddleware,
  [
    body("verified").isBoolean().withMessage("verified must be boolean"),
    body("notes").optional().isString(),
    body("transaction_id").optional().isString(),
  ],
  validate,
  async (req, res) => {
    try {
      const { paymentId } = req.params;
      const { verified, notes, transaction_id } = req.body;

      const payment = await Payment.findByPk(paymentId);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }

      const request = await Request.findByPk(payment.request_id);
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }

      if (verified) {
        await payment.update({
          payment_status: "completed",
          payment_date: new Date(),
          verified_by: req.user.id,
          verified_at: new Date(),
          transaction_id: transaction_id || payment.transaction_id,
          notes: notes || payment.notes,
        });
        await request.update({ payment_status: "completed" });
        return res.json({ message: "Payment verified successfully", payment });
      }

      await payment.update({
        payment_status: "failed",
        verified_by: req.user.id,
        verified_at: new Date(),
        notes: notes || payment.notes,
      });
      await request.update({ payment_status: "failed" });
      res.json({ message: "Payment marked as failed", payment });
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  }
);

router.get("/all", adminMiddleware, async (req, res) => {
  try {
    const { status, payment_method } = req.query;
    const where = {};
    if (status) where.payment_status = status;
    if (payment_method) where.payment_method = payment_method;

    const payments = await Payment.findAll({
      where,
      include: [
        { model: User, attributes: ["id", "name", "email"] },
        { model: Request, attributes: ["id", "description", "status"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(payments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ message: "Failed to fetch payments" });
  }
});

export default router;

