const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

const User = require("../models/User");
const Otp = require("../models/Otp");

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Username and password are required.",
      });
    }

    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.status(400).json({
        error: "Username already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      password: hashedPassword,
    });

    await newUser.save();

    res.json({
      success: true,
      message: "User registered successfully.",
    });
  } catch (error) {
    res.status(500).json({
      error: "Registration failed.",
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(400).json({
        error: "Invalid username or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        error: "Invalid username or password.",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await Otp.deleteMany({ username });

    const newOtp = new Otp({
      username,
      otp,
      createdAt: Date.now(),
    });

    await newOtp.save();

    res.json({
      success: true,
      requiresOtp: true,
      message: "OTP generated. Please verify.",
      demoOtp: otp,
      username,
    });
  } catch (error) {
    res.status(500).json({
      error: "Login failed.",
    });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { username, otp } = req.body;

    const otpEntry = await Otp.findOne({ username });

    if (!otpEntry) {
      return res.status(400).json({
        error: "No OTP request found.",
      });
    }

    if (otpEntry.otp !== otp) {
      return res.status(400).json({
        error: "Invalid OTP.",
      });
    }

    await Otp.deleteMany({ username });

    res.json({
      success: true,
      message: "OTP verified. Login successful.",
      username,
    });
  } catch (error) {
    res.status(500).json({
      error: "OTP verification failed.",
    });
  }
});

module.exports = router;