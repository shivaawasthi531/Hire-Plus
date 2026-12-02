const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');

const uploadDirectory = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename(req, file, callback) {
      callback(null, `${crypto.randomBytes(24).toString('hex')}.pdf`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (file.mimetype !== 'application/pdf' || path.extname(file.originalname).toLowerCase() !== '.pdf') {
      const error = new Error('Resume must be a PDF file');
      error.statusCode = 400;
      return callback(error);
    }
    return callback(null, true);
  }
});

function uploadResume(req, res, next) {
  upload.single('resume')(req, res, (error) => {
    if (error) {
      return next(error);
    }
    if (!req.file) {
      return next();
    }

    fs.open(req.file.path, 'r', (openError, descriptor) => {
      if (openError) {
        return next(openError);
      }
      const signature = Buffer.alloc(5);
      fs.read(descriptor, signature, 0, signature.length, 0, (readError, bytesRead) => {
        fs.close(descriptor, () => {});
        if (readError) {
          return next(readError);
        }
        if (bytesRead !== 5 || signature.toString('ascii') !== '%PDF-') {
          return fs.unlink(req.file.path, () => {
            const invalidPdf = new Error('Resume must be a valid PDF file');
            invalidPdf.statusCode = 400;
            next(invalidPdf);
          });
        }
        return next();
      });
    });
  });
}

module.exports = { uploadResume, uploadDirectory };
