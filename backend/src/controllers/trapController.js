import { recordIntrusion } from "../services/telemetryService.js";
import Decoy from "../models/Decoy.js";

function extractIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || "127.0.0.1";
}

function pickSafeHeaders(headers) {
  return {
    host: headers.host || "",
    accept: headers.accept || "",
    "accept-language": headers["accept-language"] || "",
    referer: headers.referer || "",
    origin: headers.origin || "",
  };
}

export async function getDecoyMetaController(req, res, next) {
  try {
    const decoy = await Decoy.findOne({ slug: req.params.slug });
    res.json({
      slug: req.params.slug,
      name: decoy?.name || "System Administration Portal",
      decoyType: decoy?.decoyType || "ADMIN_PORTAL",
    });
  } catch (err) {
    next(err);
  }
}

export async function trapLoginController(req, res, next) {
  try {
    const { slug } = req.params;
    const { username = "", password = "" } = req.body || {};

    await recordIntrusion({
      decoySlug: slug,
      eventType: "LOGIN_ATTEMPT",
      httpMethod: "POST",
      attackerIp: extractIp(req),
      userAgent: req.headers["user-agent"] || "",
      headers: pickSafeHeaders(req.headers),
      username,
      password,
    });

    return res.status(401).json({ error: "Invalid credentials" });
  } catch (err) {
    next(err);
  }
}

export async function trapProbeController(req, res, next) {
  try {
    const { slug } = req.params;
    const decoy = await Decoy.findOne({ slug });
    const isCanary = decoy?.decoyType === "CANARY_TOKEN" || req.query.canary === "1";

    const rawPayload = JSON.stringify({
      query: req.query || {},
      body: req.body || {},
    });

    await recordIntrusion({
      decoySlug: slug,
      eventType: isCanary ? "CANARY_TRIGGER" : "API_PROBE",
      httpMethod: req.method,
      attackerIp: extractIp(req),
      userAgent: req.headers["user-agent"] || "",
      headers: pickSafeHeaders(req.headers),
      rawPayload,
    });

    if (isCanary) {
      return res.status(200).json({
        status: "ok",
        documentId: slug,
        message: "Document verification complete.",
      });
    }

    return res.status(403).json({
      error: "Unauthorized API consumer",
      code: "ERR_INVALID_INTERNAL_TOKEN",
    });
  } catch (err) {
    next(err);
  }
}