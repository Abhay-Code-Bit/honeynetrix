import crypto from "crypto";

export function buildFirewallBlocklist(logs) {
  const uniqueIps = [...new Set(logs.map((l) => l.attackerIp).filter(Boolean))];
  const header = [
    "# HoneyNetrix Automated Firewall Blocklist",
    `# Generated: ${new Date().toISOString()}`,
    `# Total Unique Indicators: ${uniqueIps.length}`,
    "",
  ];
  return [...header, ...uniqueIps].join("\n");
}

export function buildStixBundle(logs) {
  const seenIps = new Set();
  const objects = [];

  for (const log of logs) {
    if (!log.attackerIp || seenIps.has(log.attackerIp)) continue;
    seenIps.add(log.attackerIp);

    const ts = new Date(log.createdAt || Date.now()).toISOString();
    objects.push({
      type: "indicator",
      spec_version: "2.1",
      id: `indicator--${crypto.randomUUID()}`,
      created: ts,
      modified: ts,
      name: `HoneyNetrix Deception Hit (${log.mitreTag})`,
      description: `Captured on decoy '${log.decoySlug}' from ${log.geo?.city || "Unknown"}, ${log.geo?.country || "Unknown"} (Abuse Score: ${log.geo?.abuseScore ?? 0}/100)`,
      pattern: `[ipv4-addr:value = '${log.attackerIp}']`,
      pattern_type: "stix",
      valid_from: ts,
      labels: ["malicious-activity", "honeypot-deception", (log.severity || "medium").toLowerCase()],
    });
  }

  return {
    type: "bundle",
    id: `bundle--${crypto.randomUUID()}`,
    objects,
  };
}