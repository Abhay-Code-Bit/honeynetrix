import { useEffect, useState } from "react";
import api from "../services/api";

export default function DecoyStudio() {
  const [name, setName] = useState("");
  const [decoyType, setDecoyType] = useState("ADMIN_PORTAL");
  const [slug, setSlug] = useState("");
  const [decoys, setDecoys] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDecoys = async () => {
    try {
      const res = await api.get("/decoys");
      setDecoys(res.data);
    } catch {
      setError("Backend not reachable. Check backend server & tunnel.");
    }
  };

  useEffect(() => {
    loadDecoys();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!name.trim()) {
      setError("Please enter a decoy name.");
      return;
    }
    try {
      const res = await api.post("/decoys", { name, decoyType, slug });
      setName("");
      setSlug("");
      setMessage(`Decoy deployed: /trap/${res.data.slug}`);
      loadDecoys();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create decoy.");
    }
  };

  const getApiOrigin = () => {
    const base = api.defaults.baseURL || "";
    return base.replace(/\/api\/?$/, "");
  };

  const getTrapUrl = (decoy) => {
    if (decoy.decoyType === "API_ENDPOINT") {
      return `${getApiOrigin()}/api/trap/${decoy.slug}/probe`;
    }
    if (decoy.decoyType === "CANARY_TOKEN") {
      return `${window.location.origin}/trap/${decoy.slug}?canary=1`;
    }
    return `${window.location.origin}/trap/${decoy.slug}`;
  };

  const copyTrapUrl = (decoy) => {
    const url = getTrapUrl(decoy);
    navigator.clipboard.writeText(url);
    setMessage(`Copied trap URL: ${url}`);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Decoy & Canary Token Studio</h1>

      <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 p-5 rounded-lg space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            className="w-full p-2.5 rounded bg-slate-800 text-white border border-slate-700"
            placeholder="Decoy Name (e.g., Internal Billing API)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select
            className="w-full p-2.5 rounded bg-slate-800 text-white border border-slate-700"
            value={decoyType}
            onChange={(e) => setDecoyType(e.target.value)}
          >
            <option value="ADMIN_PORTAL">Fake Web Admin Portal</option>
            <option value="API_ENDPOINT">Fake Internal API Endpoint</option>
            <option value="CANARY_TOKEN">Trackable Canary Token Link</option>
          </select>
        </div>
        <input
          className="w-full p-2.5 rounded bg-slate-800 text-white border border-slate-700"
          placeholder="Custom Slug (optional, e.g., billing-v1)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <button
          type="submit"
          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-5 py-2.5 rounded cursor-pointer"
        >
          + Deploy Decoy Trap
        </button>
      </form>

      {message && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 px-4 py-2.5 rounded text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/40 text-rose-300 px-4 py-2.5 rounded text-sm">
          {error}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Active Decoys ({decoys.length})</h2>
        {decoys.map((d) => {
          const trapUrl = getTrapUrl(d);
          return (
            <div
              key={d._id || d.id}
              className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-wrap justify-between items-center gap-4 text-white"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{d.name}</p>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    {d.decoyType}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-1">{trapUrl}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => copyTrapUrl(d)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-medium cursor-pointer"
                >
                  Copy Link
                </button>
                <a
                  href={trapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-xs font-medium"
                >
                  Trigger / Open ↗
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
