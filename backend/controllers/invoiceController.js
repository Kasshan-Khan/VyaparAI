const Invoice = require("../models/invoice");
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const uploadInvoice = async (req, res) => {
    console.log("--- uploadInvoice Controller Start ---"); // DEBUG
    try {
        if (!req.file) {
            console.error("No file in request"); // DEBUG
            return res.status(400).json({ msg: "No file uploaded" });
        }

        console.log("File received:", req.file); // DEBUG
        const { type } = req.body;

        // 1. Call Python OCR Service
        let extractedData = {};
        try {
            const formData = new FormData();
            formData.append('file', fs.createReadStream(req.file.path));

            console.log("Calling Python OCR Service...");
            const pythonResponse = await axios.post('http://localhost:8000/upload-invoice', formData, {
                headers: {
                    ...formData.getHeaders()
                }
            });
            console.log("Python OCR Response Status:", pythonResponse.status);

            if (pythonResponse.data && (pythonResponse.data.status === 'success' || pythonResponse.data.extracted_data_json)) {
                extractedData = pythonResponse.data.extracted_data_json || {};
                console.log("Extracted Data:", extractedData);
            }
        } catch (pyErr) {
            console.error("Python Service Error:", pyErr.message);
            if (pyErr.response) {
                console.error("Python Service Response:", pyErr.response.data);
            }
            // Proceed without extracted data (fallback to basic upload)
        }

        // Hardcoded ID for now - verify this is valid 24 char hex
        const debugUserId = "65c2b3d4e4b0a1b2c3d4e5f6";

        const invoiceData = {
            userId: debugUserId,
            fileUrl: req.file.path,
            type: type || "Sales",
            status: "Processing",
            // Map extracted data
            vendor: extractedData.vendor_name || "Pending OCR",
            amount: extractedData.total_amount ? parseFloat(extractedData.total_amount) : 0,
            invoiceDate: extractedData.date ? new Date(extractedData.date) : null,
            invoice_id: extractedData.invoice_number || null,
            customer: extractedData.customer_name || "Pending OCR",
            // Risk Data
            riskScore: extractedData.risk_score || 0,
            riskLevel: extractedData.risk_level || "Low",
            riskBreakdown: extractedData.breakdown || { invoice_risk: 0, vendor_risk: 0, compliance_risk: 0 },
            riskReasons: extractedData.risk_reasons || []
        };

        // Add customer name if available
        if (extractedData.customer_name) {
            // You might want to store this in description or a new field
            console.log("Customer extracted:", extractedData.customer_name);
        }

        console.log("Creating Invoice with data:", invoiceData); // DEBUG

        const newInvoice = await Invoice.create(invoiceData);

        console.log("Invoice created successfully:", newInvoice); // DEBUG

        res.json({
            msg: "File uploaded and processing started",
            invoice: newInvoice,
            extracted: extractedData
        });
    } catch (err) {
        console.error("--- Upload Error Caught ---"); // DEBUG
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
