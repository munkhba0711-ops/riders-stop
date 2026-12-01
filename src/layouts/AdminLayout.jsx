import { Link } from "react-router-dom";
import { useSystemStore } from "../store/useSystemStore";

export default function AdminLayout({ children }) {
  const setRole = useSystemStore((s) => s.setRole);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-zinc-900 border-b md:border-r border-zinc-800 p-5 flex flex-col justify-between">
        <div>
          <h1 className="text-xl font-black text-orange-500 mb-1">
            RIDERS ADMIN
          </h1>
          <p className="text-xs text-zinc-400 mb-6">
            CMS, Цэс & Тайлан удирдлага
          </p>
          <nav className="space-y-2 text-sm">
            <div className="px-3 py-2 rounded-lg bg-orange-500/15 text-orange-400 font-semibold">
              Өдрийн цэс & Today&apos;s Special
            </div>
            <div className="px-3 py-2 rounded-lg text-zinc-400">
              Edutainment CMS
            </div>
            <div className="px-3 py-2 rounded-lg text-zinc-400">
              Байршил & Geofencing
            </div>
            <div className="px-3 py-2 rounded-lg text-zinc-400">
              Борлуулалтын тайлан
            </div>
          </nav>
        </div>

        <div className="pt-6 border-t border-zinc-800 flex flex-col gap-2">
          <Link
            to="/pos"
            onClick={() => setRole("pos")}
            className="text-center text-xs bg-emerald-600 hover:bg-emerald-500 py-2 rounded-lg font-semibold"
          >
            POS Удирдлага руу шилжих
          </Link>
          <Link
            to="/"
            onClick={() => setRole("customer")}
            className="text-center text-xs bg-zinc-800 hover:bg-zinc-700 py-2 rounded-lg"
          >
            Хэрэглэгчийн веб рүү буцах
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-6 max-w-6xl">{children}</main>
    </div>
  );
}
