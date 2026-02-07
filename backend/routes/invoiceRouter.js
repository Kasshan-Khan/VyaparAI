const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { uploadInvoice, getInvoices } = require('../controllers/invoiceController');

// Upload route
router.post('/upload', upload.single('invoice'), uploadInvoice);

// Get all invoices
router.get('/', getInvoices);

module.exports = router;
