// server.js
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    // Create TTL index
    mongoose.connection.db
      .collection("devices")
      .createIndex({ lastSeen: 1 }, { expireAfterSeconds: 1800 });
  })
  .catch((err) => console.error("MongoDB connection error:", err));

// Clean IP middleware
function cleanIP(ip) {
  // Handle IPv6-mapped IPv4 and multiple IPs (x-forwarded-for)
  return ip
    .split(",")[0]
    .trim()
    .replace(/^::ffff:/, "");
}

// Routes
app.post("/api/beacon", async (req, res) => {
  const ip = cleanIP(req.headers["x-forwarded-for"] || req.ip);
  const { deviceId } = req.body;

  try {
    await mongoose
      .model("Device")
      .findOneAndUpdate(
        { deviceId },
        { ip, lastSeen: new Date() },
        { upsert: true }
      );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/lookup/:deviceId", async (req, res) => {
  try {
    const device = await mongoose.model("Device").findOne({
      deviceId: req.params.deviceId,
    });
    res.json(device ? { ip: device.ip } : { error: "Not found" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Local server running on http://localhost:${PORT}`);
});
