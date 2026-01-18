// backend/server.js
import dotenv from "dotenv";

// Load environment variables first
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB, sequelize } from "./config/db.js";

// File paths for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import routes
import authRoutes from "./routes/authRoutes.js";
import userRoute from "./routes/userRoute.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import requestTypeRoutes from "./routes/requestTypeRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import labRoutes from "./routes/labRoutes.js";
import registrarRoutes from "./routes/registrarRoutes.js";
import buildingRoutes from "./routes/buildingRoutes.js";
import campusInfoRoutes from "./routes/campusInfoRoutes.js";

// Import models
import Notification from "./models/Notification.js";
import Department from "./models/Department.js";
import Lab from "./models/Lab.js";
import Registrar from "./models/Registrar.js";

// Middleware
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { initSocket } from "./services/socketService.js";

// Destructure env variables
const {
  NODE_ENV = "development",
  PORT = 5003,
  HOST = "0.0.0.0",
  DB_HOST,
  DB_PORT = 5432,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  JWT_SECRET,
  CLIENT_ORIGIN
} = process.env;

// Validate critical environment variables
if (!DB_HOST || !DB_NAME || !DB_USER || !DB_PASSWORD) {
  console.error("❌ Missing critical DB environment variables in .env file");
  process.exit(1);
}

console.log("=== ENVIRONMENT DEBUG ===");
console.log("NODE_ENV:", NODE_ENV);
console.log("PORT:", PORT);
console.log("DB_HOST:", DB_HOST);
console.log("DB_NAME:", DB_NAME);
console.log("DB_USER:", DB_USER);
console.log("DB_PASSWORD:", DB_PASSWORD ? "DEFINED" : "NOT SET");
console.log("JWT_SECRET:", JWT_SECRET ? "DEFINED" : "UNDEFINED");
console.log("CLIENT_ORIGIN:", CLIENT_ORIGIN);
console.log("========================");

const app = express();

// Configure CORS
const allowedOrigins = CLIENT_ORIGIN
  ? CLIENT_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
  : [];

const corsOptions =
  allowedOrigins.length === 0
    ? { origin: true, credentials: true }
    : allowedOrigins.includes("*")
    ? { origin: true, credentials: false }
    : { origin: allowedOrigins, credentials: true };

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());

// Serve uploaded files
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV,
  });
});

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoute);
app.use("/api/notifications", notificationRoutes);
app.use("/api/request-types", requestTypeRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/labs", labRoutes);
app.use("/api/registrars", registrarRoutes);
app.use("/api/buildings", buildingRoutes);
app.use("/api/campus-info", campusInfoRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);

app.use(notFound);
app.use(errorHandler);

// Connect to DB and sync models
(async () => {
  try {
    await connectDB();

    const syncOptions = NODE_ENV === "production" ? {} : { alter: true };
    await sequelize.sync(syncOptions);
    console.log("✅ Database synced");

    // Seed default data if empty
    const departmentCount = await Department.count();
    if (departmentCount === 0) {
      await Department.bulkCreate([
        { name: "Computer Science", yearsOfStudy: 4 },
        { name: "Software Engineering", yearsOfStudy: 4 },
        { name: "Information Systems", yearsOfStudy: 4 },
        { name: "Electrical Engineering", yearsOfStudy: 5 },
        { name: "Civil Engineering", yearsOfStudy: 5 },
        { name: "Accounting and Finance", yearsOfStudy: 3 },
      ]);
      console.log("✅ Default departments added");
    }

    const labCount = await Lab.count();
    if (labCount === 0) {
      await Lab.bulkCreate([
        { name: "Computer Science Lab", description: "Equipped with modern computers and software for programming and research.", imageUrl: "https://via.placeholder.com/300x200?text=Computer+Lab" },
        { name: "Physics Lab", description: "Facilities for experimental physics, including optics and mechanics.", imageUrl: "https://via.placeholder.com/300x200?text=Physics+Lab" },
        { name: "Chemistry Lab", description: "State-of-the-art equipment for chemical analysis and synthesis.", imageUrl: "https://via.placeholder.com/300x200?text=Chemistry+Lab" },
      ]);
      console.log("✅ Default labs added");
    }

    const registrarCount = await Registrar.count();
    if (registrarCount === 0) {
      await Registrar.bulkCreate([
        { name: "Main Registrar's Office", description: "Handles all student academic records and admissions.", contactInfo: "registrar@dmu.edu" },
        { name: "Faculty of Technology Registrar", description: "Specific registrar services for engineering and technology students.", contactInfo: "techregistrar@dmu.edu" },
      ]);
      console.log("✅ Default registrars added");
    }
  } catch (err) {
    console.error("❌ DB sync failed:", err);
    process.exit(1);
  }
})();

// Create HTTP server and initialize WebSocket
const server = http.createServer(app);

const socketOrigins = allowedOrigins.length === 0 || allowedOrigins.includes("*") ? "*" : allowedOrigins;
const socketCredentials = socketOrigins !== "*" ? true : false;

initSocket(server, {
  origin: socketOrigins,
  credentials: socketCredentials,
});

// Start server with auto port increment if in use
const startServer = (port) => {
  server.listen(port, HOST, () => {
    console.log(`🚀 Server running on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${port}`);
    console.log(`📡 WebSocket server running on ws://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${port}`);
  }).on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.warn(`⚠️ Port ${port} is already in use. Trying port ${Number(port) + 1}...`);
      startServer(Number(port) + 1);
    } else {
      console.error("❌ Server error:", err);
      process.exit(1);
    }
  });
};

// Start the server
startServer(PORT);
