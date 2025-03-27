import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  throw new Error("Please define MONGO_URI in .env.local");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Define schema and model ONCE (outside connectDB)
const deviceSchema = new mongoose.Schema({
  deviceId: { type: String, unique: true },
  ip: { type: String, required: true }, // Removed unique:true (multiple devices can share IP)
  lastSeen: { type: Date },
});

// Create TTL index
deviceSchema.index({ lastSeen: 1 }, { expireAfterSeconds: 1800 });

// Create model
const Device = mongoose.model("Device", deviceSchema);

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        bufferCommands: false,
      })
      .then((mongoose) => {
        console.log("MongoDB Connected");
        return mongoose;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export { connectDB, Device };
