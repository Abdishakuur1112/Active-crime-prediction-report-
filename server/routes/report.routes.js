const express = require('express');
const router = express.Router();
const { createReport, getAllReports, uploadCsv } = require('../controllers/report.controller');
const authMiddleware = require('../middleware/auth.middleware');
const adminMiddleware = require('../middleware/admin.middleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// Public - Anyone can submit a text report
router.post('/', createReport);

// Private - Only logged-in users can see reports
router.get('/', authMiddleware, getAllReports);

// Admin Only - Upload CSV
router.post(
  '/upload',
  [authMiddleware, adminMiddleware],
  upload.single('file'),
  uploadCsv
);

module.exports = router;