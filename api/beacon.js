import { connectDB, Device } from "./db";

// Clean IP middleware
function cleanIP(ip) {
  // Handle IPv6-mapped IPv4 and multiple IPs (x-forwarded-for)
  return ip
    .split(",")[0]
    .trim()
    .replace(/^::ffff:/, "");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { deviceId, ip } = req.body;
    if (!deviceId) {
      return res.status(400).json({ error: "deviceId is required" });
    }

    await connectDB();
    const data = { deviceId, ip: cleanIP(ip), lastSeen: new Date() };

    // Check if device exists
    const existingDevice = await Device.findOne({ deviceId });
    if (existingDevice) {
      await Device.findOneAndUpdate(
        { deviceId },
        { $set: { ip: cleanIP(ip), lastSeen: new Date() } },
        { upsert: true }
      );
    } else {
      await Device.create(data);
    }

    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Beacon error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Sample usage:
// POST /beacon
