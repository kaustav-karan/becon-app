import { connectDB } from "./db";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { deviceId } = req.query;
    if (!deviceId) {
      return res.status(400).json({ error: "deviceId is required" });
    }

    await connectDB();
    const Device = mongoose.model("Device");

    const device = await Device.findOne({ deviceId });
    if (!device) {
      return res.status(404).json({ error: "Device not found" });
    }

    res.status(200).json(device);
  } catch (error) {
    console.error("Lookup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Sample usage:
// GET /lookup?deviceId=merci
