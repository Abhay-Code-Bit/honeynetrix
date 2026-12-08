import AttackLog from "../models/AttackLog.js";
import Decoy from "../models/Decoy.js";
import { classifyPayload, severityForMitre } from "./mitreTaggerService.js";
import { enrichIpMetadata } from "../integrations/geoIpIntegration.js";

export async function recordIntrusion({
  decoySlug,
  eventType = "LOGIN_ATTEMPT",
  httpMethod = "POST",
  attackerIp,
  userAgent = "",
  headers = {},
  username = "",
  password = "",
  rawPayload = "",
}) {
  const decoy = await Decoy.findOne({ slug: decoySlug }).catch(() => null);
  const payload = rawPayload || `user=${username}&pass=${password}`;
  const mitreTag = classifyPayload(payload, eventType);
  const severity = severityForMitre(mitreTag);

  let geo = {
    resolvedIp: (attackerIp || "127.0.0.1").replace("::ffff:", "").trim(),
    country: "India",
    city: "Bengaluru",
    region: "Karnataka",
    isp: "Network Provider",
    abuseScore: 15,
    isSimulatedLocal: false,
  };

  try {
    geo = await enrichIpMetadata(attackerIp);
  } catch {
  }

  const finalIp = geo.resolvedIp || attackerIp || "127.0.0.1";

  return AttackLog.create({
    decoySlug,
    decoyType: decoy?.decoyType || "ADMIN_PORTAL",
    eventType,
    httpMethod,
    attackerIp: finalIp,
    geo,
    userAgent,
    headers,
    capturedUsername: username,
    capturedPassword: password,
    payload,
    mitreTag,
    severity,
  });
}

export async function getRecentLogs() {
  return AttackLog.find().sort({ createdAt: -1 }).limit(300);
}

export async function getStats() {
  const logs = await AttackLog.find({}, { severity: 1, mitreTag: 1, decoyType: 1, createdAt: 1 });
  const highSeverity = logs.filter((item) => item.severity === "HIGH").length;

  const mitreCounts = {};
  const timelineBuckets = {};

  for (const log of logs) {
    const shortTag = (log.mitreTag || "Unknown").split(" - ")[0];
    mitreCounts[shortTag] = (mitreCounts[shortTag] || 0) + 1;

    const hourLabel = new Date(log.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    timelineBuckets[hourLabel] = (timelineBuckets[hourLabel] || 0) + 1;
  }

  const byMitre = Object.entries(mitreCounts).map(([technique, count]) => ({ technique, count }));
  const timeline = Object.entries(timelineBuckets)
    .slice(-10)
    .map(([time, hits]) => ({ time, hits }));

  return {
    totalHits: logs.length,
    highSeverity,
    byMitre,
    timeline,
  };
}
