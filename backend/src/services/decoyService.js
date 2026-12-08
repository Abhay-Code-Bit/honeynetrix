import crypto from "crypto";
import Decoy from "../models/Decoy.js";

function normalizeSlug(customSlug) {
  if (customSlug && customSlug.trim()) {
    return customSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }
  return crypto.randomBytes(4).toString("hex");
}

export async function createDecoy({ name, decoyType, slug }) {
  const finalSlug = normalizeSlug(slug) || crypto.randomBytes(4).toString("hex");
  return Decoy.create({
    name: name || "Admin Portal Trap",
    decoyType: decoyType || "ADMIN_PORTAL",
    slug: finalSlug,
  });
}

export async function listDecoys() {
  return Decoy.find().sort({ createdAt: -1 });
}
