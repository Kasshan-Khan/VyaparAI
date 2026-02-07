const Invoice = require("../models/invoice");

const uploadInvoice = async (req, res) => {
    console.log("--- uploadInvoice Controller Start ---"); // DEBUG
    try {
        if (!req.file) {
            console.error("No file in request"); // DEBUG
            return res.status(400).json({ msg: "No file uploaded" });
        }

        console.log("File received:", req.file); // DEBUG
        console.log("Body received:", req.body); // DEBUG

        const { type } = req.body;

        // Hardcoded ID for now - verify this is valid 24 char hex
        const debugUserId = "65c2b3d4e4b0a1b2c3d4e5f6";
        console.log("Using UserID:", debugUserId); // DEBUG

        const invoiceData = {
            userId: debugUserId,
            fileUrl: req.file.path,
            type: type || "Sales",
            status: "Processing"
        };
        console.log("Attempting to create Invoice with data:", invoiceData); // DEBUG

        const newInvoice = await Invoice.create(invoiceData);

        console.log("Invoice created successfully:", newInvoice); // DEBUG

        res.json({
            msg: "File uploaded and processing started",
            invoice: newInvoice
        });
    } catch (err) {
        console.error("--- Upload Error Caught ---"); // DEBUG
        console.error("Error Name:", err.name); // DEBUG
        console.error("Error Message:", err.message); // DEBUG
        console.error("Full Error:", err); // DEBUG

        if (err.name === 'ValidationError') {
            return res.status(400).json({ msg: "Validation Error", error: err.message });
        }
        res.status(500).json({ msg: "Server error during upload", error: err.message });
    }
};

const getInvoices = async (req, res) => {
    try {
        // TODO: Filter by userId when auth is fully wired
        const invoices = await Invoice.find().sort({ createdAt: -1 });
        res.json(invoices);
    } catch (err) {
        console.error("Fetch Error:", err);
        res.status(500).json({ msg: "Server error fetching invoices" });
    }
};

module.exports = {
    uploadInvoice,
    getInvoices
};
