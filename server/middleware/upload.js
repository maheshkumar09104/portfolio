const multer = require('multer');
const { AppError } = require('../utils/AppError');

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG, WebP, and AVIF images are allowed.', 400));
    }
    cb(null, true);
  },
});

const uploadResumeMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_RESUME_MIMES.has(file.mimetype)) {
      return cb(new AppError('Only PDF, DOC, and DOCX resume files are allowed.', 400));
    }
    cb(null, true);
  },
});

module.exports = { uploadImageMiddleware, uploadResumeMiddleware };
