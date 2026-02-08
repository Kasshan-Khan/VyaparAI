const Invoice = require("../models/invoice");
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const uploadInvoice = async (req, res) => {
    console.log("--- uploadInvoice Controller Start ---");
    try {
        if (!req.file) {
            return res.status(400).json({ msg: "No file uploaded" });
        }

        console.log("File received:", req.file.path);
        const { type } = req.body;

        // 1. Call Python NLP Engine (Gemini Integrated)
        let extractedData = {};
        const PYTHON_URL = process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:8000";

        try {
            const formData = new FormData();
            formData.append('file', fs.createReadStream(req.file.path));

            console.log(`Calling Python NLP Engine at ${PYTHON_URL}/upload-invoice ...`);
            // Python service handles Gemini extraction
            const pythonResponse = await axios.post(`${PYTHON_URL}/upload-invoice`, formData, {
                headers: {
                    ...formData.getHeaders()
                }
            });
            console.log("Python Response Status:", pythonResponse.status);

            if (pythonResponse.data && (pythonResponse.data.status === 'success' || pythonResponse.data.extracted_data_json)) {
                extractedData = pythonResponse.data.extracted_data_json || {};
                console.log("Extracted Data:", extractedData);
            } else {
                console.error("Python processed but returned invalid data structure", pythonResponse.data);
                throw new Error("Python OCR failed to return extracted data");
            }
        } catch (pyErr) {
            console.error("Python Service Connection Error:", pyErr.message);
            console.error("Python Service URL:", `${PYTHON_URL}/upload-invoice`);
            console.error(`Troubleshooting: Is Python service running at ${PYTHON_URL}?`);

            if (pyErr.code === 'ECONNREFUSED') {
                return res.status(503).json({
                    msg: "OCR Service Unavailable - Python service not running",
                    error: "Please start the Python service",
                    hint: `Run: uvicorn app:app --host 127.0.0.1 --port 8000 (Check ${PYTHON_URL})`,
                    details: pyErr.message
                });
            }
            if (pyErr.response) {
                console.error("Python Service Response Status:", pyErr.response.status);
                console.error("Python Service Response Data:", JSON.stringify(pyErr.response.data));
                return res.status(502).json({
                    msg: "OCR Processing Failed",
                    error: pyErr.response.data,
                    pythonStatus: pyErr.response.status
                });
            }
            return res.status(500).json({ msg: "Internal Error linking to OCR", error: pyErr.message });
        }

        // Hardcoded ID for now
        const debugUserId = "65c2b3d4e4b0a1b2c3d4e5f6";

        const invoiceData = {
            userId: debugUserId,
            fileUrl: req.file.path,
            type: type || "Sales",
            status: ((extractedData.riskScore || extractedData.risk_score || 0) >= 70) ? "Flagged" : ((extractedData.riskScore || extractedData.risk_score || 0) < 20) ? "Verified" : "Under Review",

            // Map extracted data
            invoice_id: extractedData.invoice_number || null,
            customer: extractedData.customer_name || "Pending OCR",
            vendor: "Pending OCR", // Extracted data deleted per request
            amount: extractedData.total_amount ? parseFloat(extractedData.total_amount) : 0,
            invoiceDate: extractedData.date ? new Date(extractedData.date) : new Date(),
            items: extractedData.items || [], // Save extracted items

            // Risk Data
            riskScore: extractedData.riskScore || extractedData.risk_score || 0,
            riskLevel: ((extractedData.riskScore || extractedData.risk_score || 0) > 70) ? "High" : ((extractedData.riskScore || extractedData.risk_score || 0) > 40) ? "Medium" : "Low",
            riskReasons: extractedData.riskReasons || extractedData.risk_reasons || []
        };

        console.log("Saving Invoice:", invoiceData);
        const newInvoice = await Invoice.create(invoiceData);

        res.json({
            msg: "File processed successfully",
            invoice: newInvoice,
            extracted: extractedData
        });

    } catch (err) {
        console.error("--- Upload Error ---", err);
        res.status(500).json({ msg: "Server error during processing", error: err.message });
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
