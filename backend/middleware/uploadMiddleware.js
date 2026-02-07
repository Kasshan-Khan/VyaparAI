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
    // Allowed ext
    const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|csv/;
    // Check ext
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb('Error: Document files only!');
    }
}

module.exports = upload;
