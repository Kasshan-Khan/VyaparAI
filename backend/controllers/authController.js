const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.js");

const generateToken = (userId) => {
  return jwt.sign({ _id: userId }, process.env.ACCESS_TOKEN_SECRET || "default_secret_key", {
    expiresIn: "1d",
  });
};

// SIGNUP
exports.signup = async (req, res) => {
  try {
    const { ownerName, businessName, email, phone, registrationNo, location, password } = req.body;

    // Validate all required fields
    const missingFields = [];
    if (!ownerName) missingFields.push("ownerName");
    if (!businessName) missingFields.push("businessName");
    if (!email) missingFields.push("email");
    if (!phone) missingFields.push("phone");
    if (!registrationNo) missingFields.push("registrationNo");
    if (!location) missingFields.push("location");
    if (!password) missingFields.push("password");

    if (missingFields.length > 0) {
      return res.status(400).json({ msg: `Missing required fields: ${missingFields.join(", ")}` });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      ownerName,
      businessName,
      email,
      phone,
      registrationNo,
      location,
      password: hashedPassword
    });

    res.status(201).json({ msg: "Signup successful" });

  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, registrationNo, password } = req.body;

    if ((!email && !registrationNo) || !password) {
      return res.status(400).json({ msg: "Please provide email/registration number and password" });
    }

    let user;
    if (registrationNo) {
      user = await User.findOne({ registrationNo });
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        ownerName: user.ownerName,
        businessName: user.businessName,
        email: user.email,
        registrationNo: user.registrationNo
      }
    });

  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// LOOKUP BUSINESS
exports.lookupBusiness = async (req, res) => {
  try {
    const { registrationNo } = req.body;
    if (!registrationNo) return res.status(400).json({ msg: "Registration No required" });

    const user = await User.findOne({ registrationNo });
    if (user) {
      return res.json({ businessName: user.businessName });
    } else {
      return res.status(404).json({ msg: "Business not found" });
    }
  } catch (err) {
    console.error("Lookup Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};
