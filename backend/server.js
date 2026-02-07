const express = require('express');
const cors = require('cors');
const connectDB = require("./db/index.js")
const dotenv = require("dotenv");

dotenv.config();

const authRouter = require("./routes/authRouter");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);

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