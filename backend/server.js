const express = require('express');
const cors = require('cors');
const connectDB = require("./db/index.js")
const dotenv = require("dotenv");

dotenv.config();

const authRouter = require("./routes/authRouter");
const invoiceRouter = require("./routes/invoiceRouter");

const app = express();

app.use(cors());
app.use(express.json());

// Global Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

app.use("/api/auth", authRouter);
app.use("/api/invoices", invoiceRouter);

app.get("/", (req, res) => {
    res.json({ message: "Backend running 🚀" });
});

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Database connection failed", err);
    });