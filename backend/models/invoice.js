const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        fileUrl: {
            type: String,
            required: true
        },
        // Extracted Invoice Number
        invoice_id: {
            type: String,
            default: null
        },
        vendor: {
            type: String,
            default: "Pending OCR"
        },
        customer: {
            type: String,
            default: "Pending OCR"
        },
        type: {
            type: String,
            enum: ["Sales", "Purchase"],
            required: true
        },
        amount: {
            type: Number,
            default: 0
        },
        invoiceDate: {
            type: Date
        },
        items: [{
            description: String,
            quantity: Number,
            unitPrice: Number,
            amount: Number
        }],
        status: {
            type: String,
            enum: ["Verified", "Flagged", "Pending", "Under Review", "Processing"],
            default: "Processing"
        },
        riskScore: {
            type: Number,
            default: 0
        },
        riskLevel: {
            type: String,
            enum: ["Low", "Medium", "High"],
            default: "Low"
        },
        riskBreakdown: {
            invoice_risk: { type: Number, default: 0 },
            vendor_risk: { type: Number, default: 0 },
            compliance_risk: { type: Number, default: 0 }
        },
        riskReasons: {
            type: [String],
            default: []
        },
        anomalyType: {
            type: String,
            default: "None"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);
