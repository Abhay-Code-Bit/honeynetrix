import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function FakeAdminLogin() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [meta, setMeta] = useState({ name: "System Administration Sign In", decoyType: "ADMIN_PORTAL" });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [canaryTriggered, setCanaryTriggered] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/trap/${slug}/meta`)
      .then((res) => {
        if (!active) return;
        setMeta(res.data);
        const isCanary = res.data.decoyType === "CANARY_TOKEN" || searchParams.get("canary") === "1";
        if (isCanary) {
          api.get(`/trap/${slug}/probe?canary=1`).catch(() => {});
          setCanaryTriggered(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/trap/${slug}/login`, { username, password });
    } catch (err) {
      setError(err.response?.data?.error || "Authentication failed.");
    }
  };

  if (canaryTriggered) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-lg space-y-3 text-center">
          <h2 className="text-lg font-semibold text-slate-200">Internal Document Viewer</h2>
          <p className="text-sm text-slate-400">
            This resource requires VPN authorization. Your access request reference has been logged.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-slate-900 border border-slate-800 p-6 rounded-lg space-y-4 text-white"
      >
        <h2 className="text-xl font-bold">{meta.name}</h2>
        <input
          className="w-full p-2.5 rounded bg-slate-800 border border-slate-700"
          placeholder="Administrator Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          className="w-full p-2.5 rounded bg-slate-800 border border-slate-700"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <button className="w-full bg-blue-600 hover:bg-blue-700 py-2.5 rounded font-semibold cursor-pointer">
          Sign In
        </button>
      </form>
    </div>
  );
}