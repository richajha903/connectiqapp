import multer from "multer";

// Keeps the uploaded image in memory (req.file.buffer) so we can send it to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5 MB
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")), // images only
});

export default upload;
