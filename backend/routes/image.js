const express = require("express");
const router = express.Router();
const Image = require("../models/image");

const {
  S3Client,
  GetObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// save metadata
router.post("/", async (req, res) => {
  try {
    const { filename, key, url, contentType } = req.body;
    const image = await Image.create({ filename, key, url, contentType });
    res.json(image);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// list all
router.get("/", async (_req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });
    const withSigned = await Promise.all(
      images.map(async (img) => {
        const cmd = new GetObjectCommand({
          Bucket: process.env.S3_BUCKET_NAME,
          Key: img.key,
        });
        const signedUrl = await getSignedUrl(s3, cmd, { expiresIn: 3600 });
        return { ...img.toObject(), signedUrl };
      })
    );
    res.json(withSigned);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// delete one
router.delete("/:id", async (req, res) => {
  try {
    console.log("🗑️ DELETE called for id:", req.params.id);

    const image = await Image.findById(req.params.id);
    if (!image) {
      console.log("❌ Image not found");
      return res.status(404).json({ error: "Image not found" });
    }

    console.log("🪣 Deleting from S3:", image.key);

    const delCmd = new DeleteObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: image.key,
    });
    await s3.send(delCmd);

    console.log("✅ Deleted from S3, now removing from Mongo...");
    await Image.findByIdAndDelete(req.params.id);

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("💥 Delete error:", err);
    res.status(500).json({ error: err.message || "Failed to delete" });
  }
});


module.exports = router;
