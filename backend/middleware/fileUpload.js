import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Generic upload configuration
const createUploadConfig = (subDir, filenamePrefix = '') => {
  const uploadsDir = path.join(__dirname, `../uploads/${subDir}`);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      const name = filenamePrefix || path.basename(file.originalname, ext);
      cb(null, `${name}-${uniqueSuffix}${ext}`);
    },
  });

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

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter,
  });
};

// Request attachments upload
const requestUpload = createUploadConfig('requests');
export const uploadMultiple = (req, res, next) => {
  const multerMiddleware = requestUpload.array("attachments", 5);
  multerMiddleware(req, res, (err) => {
    if (err) {
      console.error("Upload error:", err);
      return next(err);
    }
    next();
  });
};

// Payment proof upload
const paymentUpload = createUploadConfig('payments', 'proof');
export const uploadPaymentProof = paymentUpload.single('paymentProof');