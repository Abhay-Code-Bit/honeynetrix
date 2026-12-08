import { getRecentLogs, getStats } from "../services/telemetryService.js";
import { buildFirewallBlocklist, buildStixBundle } from "../integrations/stixExportIntegration.js";

export async function getLogsController(req, res, next) {
  try {
    const logs = await getRecentLogs();
    res.json(logs);
  } catch (err) {
    next(err);
  }
}

export async function getStatsController(req, res, next) {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

export async function exportBlocklistController(req, res, next) {
  try {
    const logs = await getRecentLogs();
    const txt = buildFirewallBlocklist(logs);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="honeynetrix-blocklist.txt"');
    res.send(txt);
  } catch (err) {
    next(err);
  }
}

export async function exportStixController(req, res, next) {
  try {
    const logs = await getRecentLogs();
    const bundle = buildStixBundle(logs);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="honeynetrix-stix-feed.json"');
    res.send(JSON.stringify(bundle, null, 2));
  } catch (err) {
    next(err);
  }
}