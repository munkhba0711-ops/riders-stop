import { Link } from "react-router-dom";
import { useSystemStore } from "../store/useSystemStore";

export default function PosLayout({ children }) {
  const { settings, togglePreorder, setRole } = useSystemStore();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* POS Top Bar + Оргил ачааллын Pre-order Toggle Switch */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-black text-orange-500 text-xl">RIDERS POS</span>
          <span className="text-xs bg-slate-800 px-2.5 py-1 rounded text-slate-300">
            Касс & Гал тогооны удирдлага
          </span>
        </div>

        {/* Том Toggle Switch */}
        <div className="flex items-center gap-3 bg-slate-800 px-4 py-2 rounded-xl">
          <span className="text-sm font-semibold">
            Урьдчилсан захиалга (Pre-order):
          </span>
          <button
            onClick={togglePreorder}
            className={`w-14 h-7 rounded-full transition p-1 ${
              settings.isPreorderActive ? "bg-emerald-500" : "bg-rose-600"
            }`}
          >
            <div
              className={`bg-white w-5 h-5 rounded-full transition-transform ${
                settings.isPreorderActive ? "translate-x-7" : "translate-x-0"
              }`}
            />
          </button>
          <span className="text-xs font-bold uppercase">
            {settings.isPreorderActive ? "ON" : "OFF"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            onClick={() => setRole("admin")}
            className="text-xs bg-indigo-600 hover:bg-indigo-500 px-3 py-2 rounded-lg font-medium"
          >
            Админ самбар
          </Link>
          <Link
            to="/"
            onClick={() => setRole("customer")}
            className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg"
          >
            Хэрэглэгчийн харагдац
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">{children}</main>
    </div>
  );
}
