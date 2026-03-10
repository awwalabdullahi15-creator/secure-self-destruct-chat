const crypto = require("crypto");

const algorithm = "aes-256-cbc";
const secretKey = process.env.SECRET_KEY;
const hmacKey = process.env.HMAC_KEY;

function encryptMessage(text) {
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(
    algorithm,
    Buffer.from(secretKey),
    iv
  );

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  return {
    encryptedText: encrypted,
    iv: iv.toString("hex"),
  };
}

function decryptMessage(encryptedText, ivHex) {
  const decipher = crypto.createDecipheriv(
    algorithm,
    Buffer.from(secretKey),
    Buffer.from(ivHex, "hex")
  );

  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

function createHmac(encryptedText, iv) {
  return crypto
    .createHmac("sha256", hmacKey)
    .update(encryptedText + iv)
    .digest("hex");
}

function verifyHmac(encryptedText, iv, storedHmac) {
  const recalculatedHmac = createHmac(encryptedText, iv);

  return crypto.timingSafeEqual(
    Buffer.from(recalculatedHmac, "hex"),
    Buffer.from(storedHmac, "hex")
  );
}

module.exports = {
  encryptMessage,
  decryptMessage,
  createHmac,
  verifyHmac,
};