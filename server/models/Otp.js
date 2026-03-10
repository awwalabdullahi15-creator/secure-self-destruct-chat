const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Number,
    required: true,
  },
});

module.exports = mongoose.model("Otp", otpSchema);