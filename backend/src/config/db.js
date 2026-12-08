import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/honeynetrix";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}
