require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const signRoute = require("./routes/sign");
const imageRoute = require("./routes/image");     // singular file name

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Mongo
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("Mongo error:", err));

// Routes
app.use("/api/sign-s3", signRoute);
app.use("/api/images", imageRoute);                // all image routes live here

app.get("/", (req, res) => res.send("Backend up ✅"));

app.listen(PORT, () => console.log(`🚀 Server on ${PORT}`));
