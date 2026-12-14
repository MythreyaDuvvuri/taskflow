import { NavLink } from 'react-router-dom';

const navLinkClass = ({ isActive }) => `rounded-lg px-3 py-2 transition-colors ${isActive ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`;

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">TaskFlow</p>
        <nav aria-label="Primary navigation" className="mt-5 flex flex-wrap gap-2 text-xs font-medium sm:text-sm md:flex-col md:gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/tasks" end className={navLinkClass}>
            Tasks
          </NavLink>
          <NavLink to="/trash" className={navLinkClass}>
            Recently Deleted
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            Settings (Placeholder)
          </NavLink>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </div>
  );
}
