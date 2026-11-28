// ================= DATABASE CONNECTION =================
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState >= 1) {
    return;
  }
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URL;
    await mongoose.connect(mongoUri as string);
    console.log("MongoDB Connected ✅");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("MongoDB Error ❌", message);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  }
};

export default connectDB;
