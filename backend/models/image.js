const mongoose = require("mongoose");

const ImageSchema = new mongoose.Schema({
  filename: String,
  key: String,
  url: String,
  contentType: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Image", ImageSchema);
