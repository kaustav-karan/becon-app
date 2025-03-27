const os = require("os");
const DEVICE_ID = "merci"; // e.g., "johns-iphone-13"

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const iface of Object.values(interfaces)) {
    for (const config of iface) {
      if (config.family === "IPv4" && !config.internal) {
        return config.address;
      }
    }
  }
  return "127.0.0.1"; // Fallback to localhost if not found
}

async function sendBeacon() {
  // Get the local IP address
  const address  = getLocalIP();
  try {
    const response = await fetch("https://api.korpsin.in/beacon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: DEVICE_ID, ip: address }),
    });
    console.log("Beacon sent:", await response.json());
  } catch (error) {
    console.error("Beacon error:", error);
  }
}

// Send every 15 minutes (900,000 ms)
// setInterval(sendBeacon, 900000);
sendBeacon();