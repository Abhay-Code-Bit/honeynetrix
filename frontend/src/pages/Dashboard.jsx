import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import StatCard from "../components/StatCard";
import TelemetryCharts from "../components/TelemetryCharts";
import AttackTable from "../components/AttackTable";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalHits: 0,
    highSeverity: 0,
    byMitre: [],
    timeline: [],
  });
  const [logs, setLogs] = useState([]);
  const [statusError, setStatusError] = useState("");

  const fetchTelemetry = async () => {
    try {
      const [statsRes, logsRes] = await Promise.all([
        api.get("/telemetry/stats"),
        api.get("/telemetry/logs"),
      ]);
      setStats(statsRes.data);
      setLogs(logsRes.data);
      setStatusError("");
    } catch {
      setStatusError("Cannot reach backend on http://localhost:8080. Check your backend terminal.");
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 4000);
    return () => clearInterval(interval);
  }, []);

  const downloadFeed = async (endpoint, filename) => {
    try {
      const res = await api.get(endpoint, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setStatusError("Export failed. Ensure backend is running.");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Intrusion Telemetry Console</h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => downloadFeed("/telemetry/export/blocklist", "honeynetrix-blocklist.txt")}
            className="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-amber-300 cursor-pointer"
          >
            Export Firewall Blocklist (.txt)
          </button>
          <button
            onClick={() => downloadFeed("/telemetry/export/stix", "honeynetrix-stix-feed.json")}
            className="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-sky-300 cursor-pointer"
          >
            Export STIX 2.1 Feed (.json)
          </button>
          <button
            onClick={fetchTelemetry}
            className="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
          >
            Refresh
          </button>
          <Link
            to="/studio"
            className="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-600 text-xs font-semibold text-slate-950 flex items-center"
          >
            + Create Decoy Trap
          </Link>
        </div>
      </div>

      {statusError && (
        <div className="bg-rose-500/10 border border-rose-500/40 text-rose-300 px-4 py-3 rounded text-sm">
          {statusError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Total Trap Hits" value={stats.totalHits} />
        <StatCard label="High Severity TTPs" value={stats.highSeverity} />
        <StatCard
          label="Unique Attacker IPs"
          value={new Set(logs.map((l) => l.attackerIp)).size}
        />
      </div>

      <TelemetryCharts byMitre={stats.byMitre} timeline={stats.timeline} />

      <div className="space-y-2">
        <p className="text-xs text-slate-400">
          Click any captured intrusion row below to inspect full User-Agent, ISP, and session payload details.
        </p>
        <AttackTable logs={logs} />
      </div>
    </div>
  );
}