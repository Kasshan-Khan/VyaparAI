const multer = require('multer');
const path = require('path');

// Set storage engine
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        console.log("Multer Destination called for:", file.originalname); // DEBUG LOG
        const uploadPath = path.join(__dirname, '../uploads/invoices/');
        console.log("Upload Path:", uploadPath); // DEBUG LOG
        cb(null, 'uploads/invoices/');
    },
    filename: function (req, file, cb) {
        // Generate unique filename: fieldname-timestamp-originalname
        const filename = file.fieldname + '-' + Date.now() + path.extname(file.originalname);
        console.log("Generated Filename:", filename); // DEBUG LOG
        cb(null, filename);
    }
});

// Init upload
const upload = multer({
    storage: storage,
    limits: { fileSize: 10000000 }, // 10MB limit
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

// Check file type
function checkFileType(file, cb) {
    // Allowed extensions
    const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|csv/;
    // Check extension
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    // Allowed MIME types - comprehensive list for common invoice formats
    const allowedMimeTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
        'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv', 'application/vnd.ms-excel'
    ];
    const mimetype = allowedMimeTypes.includes(file.mimetype);

    if (mimetype && extname) {
        console.log(`✓ File validation passed: ${file.originalname} (${file.mimetype})`);
        return cb(null, true);
    } else {
        console.error(`✗ File validation failed: ${file.originalname} (${file.mimetype})`);
        cb(new Error(`Invalid file type. Allowed: PDF, Excel, CSV, Images. Received: ${file.mimetype}`));
    }
}

module.exports = upload;
