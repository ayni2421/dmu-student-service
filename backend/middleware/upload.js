import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads/requests");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-random-originalname
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  },
});

// File filter - only allow specific file types
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Only images (JPEG, PNG), PDFs, and Word documents are allowed"), false);
  }
};

// Configure multer
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max file size
  },
  fileFilter: fileFilter,
});

// Middleware for multiple files (up to 5 files)
export const uploadMultiple = (req, res, next) => {
  console.log("=== UPLOAD MIDDLEWARE DEBUG ===");
  console.log("Content-Type:", req.headers['content-type']);
  console.log("Request body keys:", Object.keys(req.body || {}));
  console.log("Files before multer:", req.files);

  const multerMiddleware = upload.array("attachments", 5);

  multerMiddleware(req, res, (err) => {
    console.log("Files after multer:", req.files);
    if (req.files && req.files.length > 0) {
      console.log(`Processed ${req.files.length} files:`);
      req.files.forEach((file, index) => {
        console.log(`  File ${index + 1}: ${file.originalname} -> ${file.filename} (${file.size} bytes)`);
      });
    }

    if (err) {
      console.error("Multer error:", err);
      return next(err);
    }

    next();
  });
};

