import { NavLink } from 'react-router-dom';
import { CheckCircle2, LayoutDashboard, ListTodo, Settings, Trash2 } from 'lucide-react';

const navLinkClass = ({ isActive }) => `inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors ${isActive ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`;

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <CheckCircle2 size={21} strokeWidth={2.25} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold tracking-[0.16em] text-slate-900">TASKFLOW</p>
            <p className="mt-0.5 text-xs text-slate-500">Focus. Finish. Flow.</p>
          </div>
        </div>
        <nav aria-label="Primary navigation" className="mt-5 flex flex-wrap gap-2 text-xs font-medium sm:text-sm md:flex-col md:gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
          </NavLink>
          <NavLink to="/tasks" end className={navLinkClass}>
            <ListTodo size={16} aria-hidden="true" /> Tasks
          </NavLink>
          <NavLink to="/trash" className={navLinkClass}>
            <Trash2 size={16} aria-hidden="true" /> Recently Deleted
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            <Settings size={16} aria-hidden="true" /> Settings (Placeholder)
          </NavLink>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </div>
  );
}
