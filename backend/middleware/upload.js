const multer = require('multer');
const maxMb = Number(process.env.MAX_UPLOAD_MB) || 10;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

// Memory storage: the image is never written to disk, so nothing is retained without consent.
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      const err = new Error('Unsupported file type. Upload a JPG, PNG or WebP image.');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  }
});
