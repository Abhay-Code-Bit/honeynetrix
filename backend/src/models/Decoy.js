import mongoose from "mongoose";

const decoySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    decoyType: {
      type: String,
      enum: ["ADMIN_PORTAL", "API_ENDPOINT", "CANARY_TOKEN"],
      default: "ADMIN_PORTAL",
    },
    slug: { type: String, required: true, unique: true, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Decoy", decoySchema);
