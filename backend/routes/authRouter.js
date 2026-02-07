const express = require("express");
const router = express.Router();

const { signup, login, lookupBusiness } = require("../controllers/authController");

// API routes (JSON only)
router.post("/signup", signup);
router.post("/login", login);
router.post("/lookup", lookupBusiness);

module.exports = router;
