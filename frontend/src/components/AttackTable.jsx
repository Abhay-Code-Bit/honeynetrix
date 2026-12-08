import { Fragment, useState } from "react";

export default function AttackTable({ logs }) {
  const [expandedId, setExpandedId] = useState(null);

  if (!logs.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 text-center text-slate-400">
        No trap hits captured yet. Go to <span className="text-emerald-400 font-semibold">Decoy Studio</span>, create a trap, and open its link to test an attack.
      </div>
    );
  }

  const toggleRow = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-lg">
      <table className="w-full text-left text-sm text-slate-300">
        <thead className="bg-slate-800/70 text-slate-400 uppercase text-xs">
          <tr>
            <th className="p-3">Decoy / Type</th>
            <th className="p-3">IP & Geo Location</th>
            <th className="p-3">Abuse Score</th>
            <th className="p-3">Captured Payload</th>
            <th className="p-3">MITRE TTP</th>
            <th className="p-3">Severity</th>
            <th className="p-3">Replay</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => {
            const id = log._id || log.id;
            const isOpen = expandedId === id;
            return (
              <Fragment key={id}>
                <tr
                  onClick={() => toggleRow(id)}
                  className="border-t border-slate-800 hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="p-3">
                    <p className="font-mono text-xs text-emerald-400">{log.decoySlug}</p>
                    <p className="text-[11px] text-slate-400">{log.eventType || "LOGIN_ATTEMPT"}</p>
                  </td>
                  <td className="p-3">
                    <p className="font-mono text-xs">{log.attackerIp}</p>
                    <p className="text-xs text-slate-400">
                      {log.geo?.city || "Unknown"}, {log.geo?.country || "Unknown"}
                      {log.geo?.isSimulatedLocal ? " (Local Sim)" : ""}
                    </p>
                  </td>
                  <td className="p-3 font-mono text-xs">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        (log.geo?.abuseScore || 0) >= 80
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {log.geo?.abuseScore ?? 0}/100
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs max-w-xs truncate">
                    {log.capturedUsername
                      ? `${log.capturedUsername} / ${log.capturedPassword}`
                      : log.payload}
                  </td>
                  <td className="p-3 text-amber-300 text-xs">{log.mitreTag}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        log.severity === "HIGH"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {log.severity}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-emerald-400 font-medium">
                    {isOpen ? "Hide ▲" : "Inspect ▼"}
                  </td>
                </tr>

                {isOpen && (
                  <tr className="bg-slate-950/90 border-t border-slate-800">
                    <td colSpan={7} className="p-4 text-xs space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="bg-slate-900 p-3 rounded border border-slate-800">
                          <p className="text-slate-400 uppercase text-[10px]">Timestamp & Method</p>
                          <p className="font-mono mt-1 text-slate-200">
                            {log.httpMethod || "POST"} •{" "}
                            {log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}
                          </p>
                        </div>
                        <div className="bg-slate-900 p-3 rounded border border-slate-800">
                          <p className="text-slate-400 uppercase text-[10px]">ISP / ASN</p>
                          <p className="font-mono mt-1 text-slate-200">{log.geo?.isp || "Unknown ISP"}</p>
                        </div>
                        <div className="bg-slate-900 p-3 rounded border border-slate-800">
                          <p className="text-slate-400 uppercase text-[10px]">User-Agent</p>
                          <p className="font-mono mt-1 text-slate-200 break-all">
                            {log.userAgent || "Not provided"}
                          </p>
                        </div>
                      </div>
                      <div className="bg-slate-900 p-3 rounded border border-slate-800">
                        <p className="text-slate-400 uppercase text-[10px]">Full Payload & Captured Headers</p>
                        <pre className="mt-1 text-emerald-300 overflow-x-auto">
                          {JSON.stringify({ payload: log.payload, headers: log.headers }, null, 2)}
                        </pre>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}