import { NavLink, Outlet } from "react-router-dom";
import {
  Ticket,
  CalendarDays,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function DashboardLayout() {
  const { session, isAdmin, logout } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <NavLink to="/events" className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <Ticket size={24} />
            </div>

            <span className="text-xl font-bold text-slate-900">
              EventHub
            </span>
          </NavLink>

          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-2">
            <NavLink to="/events" className={navClass}>
              <CalendarDays size={18} />
              Events
            </NavLink>

            <NavLink to="/bookings" className={navClass}>
              <Ticket size={18} />
              My Bookings
            </NavLink>

            {isAdmin && (
              <NavLink to="/admin" className={navClass}>
                <ShieldCheck size={18} />
                Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {session?.user.name}
              </p>
              <p className="text-xs text-slate-500">
                {isAdmin ? "Administrator" : "Member"}
              </p>
            </div>

            <button
              onClick={logout}
              aria-label="Logout"
              title="Logout"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        EventHub - Discover. Book. Experience.
      </footer>
    </div>
  );
}
