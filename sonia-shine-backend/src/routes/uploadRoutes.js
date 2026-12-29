// POST /api/upload  (admin only)
// Body: { "data": "data:image/png;base64,..." }  ->  { data: { url: "/uploads/<file>" } }
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const express = require("express");
const authenticate = require("../middleware/auth");
const authorize = require("../middleware/authorize");

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
const MAX_BYTES = 2 * 1024 * 1024;

// The first bytes of the file must match the declared type.
const TYPES = {
  "image/png": { ext: "png", check: (b) => b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" },
  "image/jpeg": { ext: "jpg", check: (b) => b.subarray(0, 3).toString("hex") === "ffd8ff" },
  "image/webp": { ext: "webp", check: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
};

const invalid = (res, message) =>
  res.status(400).json({ success: false, message: "Validation failed", errors: [message] });

// The login and role are checked before the large body is read.
router.post("/", authenticate, authorize("admin"), express.json({ limit: "3mb" }), async (req, res, next) => {
  try {
    const data = req.body && req.body.data;
    const match = typeof data === "string" && /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
    if (!match) return invalid(res, "data must be a PNG, JPEG or WebP image as a base64 data URL");

    const type = TYPES[match[1]];
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > MAX_BYTES) return invalid(res, "the image must be 2 MB or less");
    if (!type.check(buffer)) return invalid(res, "the file content does not match its type");

    const name = `${crypto.randomUUID()}.${type.ext}`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
    res.status(201).json({ success: true, message: "Image uploaded", data: { url: `/uploads/${name}` } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
