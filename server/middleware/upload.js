const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const sharp = require('sharp');

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'assets', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.heic', '.heif']);
const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
  'application/octet-stream'
]);

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_IMAGE_EXT.has(ext) || !ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      return cb(new Error('Format gambar tidak didukung. Gunakan JPG, PNG, WebP, AVIF, atau HEIC.'));
    }
    cb(null, true);
  }
});

const excelUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!['.xlsx', '.xls', '.csv'].includes(ext)) {
      return cb(new Error('Format file harus Excel (.xlsx, .xls) atau CSV (.csv).'));
    }
    cb(null, true);
  }
});

async function saveOptimizedImage(buffer, prefix = 'img', maxWidth = 1200) {
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.webp`;
  const targetPath = path.join(UPLOAD_DIR, filename);

  await sharp(buffer)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(targetPath);

  return `/assets/uploads/${filename}`;
}

function removeUploadedFile(publicPath) {
  if (!publicPath || !publicPath.startsWith('/assets/uploads/')) return;
  const safeName = path.basename(publicPath);
  const fullPath = path.join(UPLOAD_DIR, safeName);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // ignore cleanup error
    }
  }
}

module.exports = {
  imageUpload,
  excelUpload,
  saveOptimizedImage,
  removeUploadedFile
};
