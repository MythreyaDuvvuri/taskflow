import { NavLink } from 'react-router-dom';

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">TaskFlow</p>
          <nav aria-label="Primary navigation" className="flex gap-4 text-sm font-medium">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'text-slate-900' : 'text-slate-500')}>
              Dashboard
            </NavLink>
            <NavLink to="/tasks" className={({ isActive }) => (isActive ? 'text-slate-900' : 'text-slate-500')}>
              Tasks
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => (isActive ? 'text-slate-900' : 'text-slate-500')}>
              Settings
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
