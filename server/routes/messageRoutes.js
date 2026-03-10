const express = require("express");
const router = express.Router();

const Message = require("../models/Message");

const {
  encryptMessage,
  decryptMessage,
  createHmac,
  verifyHmac,
} = require("../utils/cryptoUtils");

router.get("/messages", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 });

    const decryptedMessages = messages.map((msg) => {
      const isValid = verifyHmac(msg.encryptedText, msg.iv, msg.hmac);

      if (!isValid) {
        return {
          ...msg.toObject(),
          text: "[Message integrity check failed]",
        };
      }

      return {
        ...msg.toObject(),
        text: decryptMessage(msg.encryptedText, msg.iv),
      };
    });

    res.json(decryptedMessages);
  } catch (error) {
    res.status(500).json({
      error: "Failed to load messages.",
    });
  }
});

router.post("/message", async (req, res) => {
  try {
    const { text, timer, sender } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        error: "Message text is required.",
      });
    }

    const allowedTimers = [5, 10, 30];
    const selectedTimer = allowedTimers.includes(Number(timer))
      ? Number(timer)
      : 10;

    const encryptedData = encryptMessage(text.trim());
    const messageHmac = createHmac(
      encryptedData.encryptedText,
      encryptedData.iv
    );

    const newMessage = new Message({
      sender: sender || "You",
      encryptedText: encryptedData.encryptedText,
      iv: encryptedData.iv,
      hmac: messageHmac,
      createdAt: Date.now(),
      isRead: false,
      readAt: null,
      timer: selectedTimer,
      expiresAt: null,
    });

    await newMessage.save();

    res.json({
      success: true,
      message: {
        ...newMessage.toObject(),
        text: text.trim(),
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to send message.",
    });
  }
});

router.post("/messages/:id/read", async (req, res) => {
  try {
    const messageId = req.params.id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        error: "Message not found.",
      });
    }

    const isValid = verifyHmac(message.encryptedText, message.iv, message.hmac);

    if (!isValid) {
      return res.status(400).json({
        error: "Message integrity verification failed.",
      });
    }

    if (!message.isRead) {
      message.isRead = true;
      message.readAt = Date.now();
      message.expiresAt = Date.now() + message.timer * 1000;

      await message.save();

      setTimeout(async () => {
        try {
          await Message.findByIdAndDelete(message._id);
          console.log("Message deleted after read.");
        } catch (error) {
          console.error("Failed to delete message:", error.message);
        }
      }, message.timer * 1000);
    }

    res.json({
      success: true,
      message: {
        ...message.toObject(),
        text: decryptMessage(message.encryptedText, message.iv),
      },
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to mark message as read.",
    });
  }
});

module.exports = router;