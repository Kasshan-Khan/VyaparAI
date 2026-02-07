const Invoice = require("../models/invoice");

const uploadInvoice = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: "No file uploaded" });
        }

        const { type } = req.body; // Expecting 'Sales' or 'Purchase' from frontend

        const newInvoice = await Invoice.create({
            userId: "65c2b3d4e4b0a1b2c3d4e5f6", // TODO: Get from auth middleware
            fileUrl: req.file.path,
            type: type || "Sales", // Default to Sales if not provided
            status: "Processing"
        });

        res.json({
            msg: "File uploaded and processing started",
            invoice: newInvoice
        });
    } catch (err) {
        console.error("Upload Error:", err);
        res.status(500).json({ msg: "Server error during upload" });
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
