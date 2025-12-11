
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const uri = process.env.DB_URI || "mongodb://127.0.0.1:27017/spendsmartDB";
    if (!uri) throw new Error("DB_URI is not defined in environment variables");
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
};

export default connectDB;
