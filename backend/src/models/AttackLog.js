import mongoose from "mongoose";

const attackLogSchema = new mongoose.Schema(
  {
    decoySlug: { type: String, required: true, index: true },
    decoyType: { type: String, default: "ADMIN_PORTAL" },
    eventType: { type: String, default: "LOGIN_ATTEMPT" },
    httpMethod: { type: String, default: "POST" },
    attackerIp: { type: String, required: true },
    geo: {
      country: { type: String, default: "Unknown" },
      city: { type: String, default: "Unknown" },
      isp: { type: String, default: "Unknown ISP" },
      abuseScore: { type: Number, default: 0 },
      isSimulatedLocal: { type: Boolean, default: false },
    },
    userAgent: { type: String, default: "" },
    headers: { type: Object, default: {} },
    capturedUsername: { type: String, default: "" },
    capturedPassword: { type: String, default: "" },
    payload: { type: String, default: "" },
    mitreTag: { type: String, required: true },
    severity: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
  },
  { timestamps: true }
);

export default mongoose.model("AttackLog", attackLogSchema);