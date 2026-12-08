import { NavLink } from "react-router-dom";

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-4 py-2 rounded-md text-sm font-medium transition cursor-pointer ${
      isActive
        ? "bg-emerald-500 text-slate-950 font-semibold"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <nav className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
      <NavLink to="/" className="font-bold text-xl tracking-wide text-emerald-400">
        HoneyNetrix
      </NavLink>
      <div className="flex items-center gap-3">
        <NavLink to="/" end className={linkClass}>
          Telemetry Dashboard
        </NavLink>
        <NavLink to="/studio" className={linkClass}>
          + Decoy Studio
        </NavLink>
      </div>
    </nav>
  );
}
