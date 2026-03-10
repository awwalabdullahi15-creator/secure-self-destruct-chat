const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  sender: {
    type: String,
    required: true,
  },
  encryptedText: {
    type: String,
    required: true,
  },
  iv: {
    type: String,
    required: true,
  },
  hmac: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Number,
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  readAt: {
    type: Number,
    default: null,
  },
  timer: {
    type: Number,
    required: true,
  },
  expiresAt: {
    type: Number,
    default: null,
  },
});

module.exports = mongoose.model("Message", messageSchema);