export function classifyPayload(input = "", eventType = "LOGIN_ATTEMPT") {
  const text = String(input).toLowerCase();

  if (text.includes("' or ") || text.includes("union select") || text.includes("--") || text.includes("1=1")) {
    return "T1190 - Exploit Public-Facing Application (SQLi)";
  }
  if (text.includes("<script>") || text.includes("onerror=") || text.includes("javascript:")) {
    return "T1059.007 - Command & Scripting Interpreter (XSS)";
  }
  if (text.includes("../") || text.includes("/etc/passwd") || text.includes(".env")) {
    return "T1083 - File and Directory Discovery";
  }
  if (eventType === "CANARY_TRIGGER") {
    return "T1078 - Valid Accounts / Canary Token Tripwire";
  }
  if (eventType === "API_PROBE") {
    return "T1595.002 - Active Scanning: Vulnerability Scanning";
  }
  return "T1110 - Brute Force / Credential Access";
}

export function severityForMitre(mitreTag) {
  if (
    mitreTag.startsWith("T1190") ||
    mitreTag.startsWith("T1059") ||
    mitreTag.startsWith("T1078") ||
    mitreTag.startsWith("T1083")
  ) {
    return "HIGH";
  }
  return "MEDIUM";
}