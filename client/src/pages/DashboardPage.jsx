import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { apiErrorMessage } from '../services/api.js';
import { getDashboardAnalytics } from '../services/taskService.js';
import StatePanel from '../components/ui/StatePanel.jsx';

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    setIsLoading(true);
    try {
      setAnalytics(await getDashboardAnalytics());
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'Unable to load dashboard data.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    const handleTaskMutation = () => loadDashboard();
    window.addEventListener('taskflow:tasks-changed', handleTaskMutation);

    return () => window.removeEventListener('taskflow:tasks-changed', handleTaskMutation);
  }, []);

  return (
    <section aria-labelledby="dashboard-title" className="space-y-6">
      <div>
        <h1 id="dashboard-title" className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-slate-600">A live overview of your active tasks.</p>
      </div>
      {isLoading ? (
        <StatePanel kind="loading" title="Loading dashboard..." message="Preparing your task overview." />
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-rose-800">
          <p>{error}</p>
          <button type="button" onClick={loadDashboard} className="tf-button tf-button-secondary mt-4 border-rose-300"><RefreshCw size={15} aria-hidden="true" /> Try again</button>
        </div>
      ) : (
        <>
          <section aria-labelledby="task-summary-title" className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-300">Task overview</p>
            <h2 id="task-summary-title" className="mt-2 text-3xl font-semibold tracking-tight">{analytics.total} active tasks</h2>
            <p className="mt-2 max-w-xl text-slate-300">Keep your work moving by focusing on what is pending and reviewing what you have completed.</p>
          </section>
          {analytics.total === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-medium text-slate-900">Your dashboard is ready.</p>
              <p className="mt-2 text-sm text-slate-600">Create a task to start seeing your activity here.</p>
            </div>
          )}
          <section aria-labelledby="status-summary-title">
            <h2 id="status-summary-title" className="text-lg font-semibold">Status at a glance</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Pending</p>
              <p className="mt-2 text-3xl font-semibold">{analytics.pending}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Completed</p>
              <p className="mt-2 text-3xl font-semibold">{analytics.completed}</p>
            </article>
            <article className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
              <p className="text-sm text-amber-700">Overdue</p>
              <p className="mt-2 text-3xl font-semibold text-amber-900">{analytics.overdue}</p>
            </article>
            </div>
          </section>
          <section aria-labelledby="priority-counts-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 id="priority-counts-title" className="font-semibold">Priority counts</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {['high', 'medium', 'low'].map((priority) => (
                <div key={priority} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm capitalize text-slate-500">{priority}</p>
                  <p className="mt-1 text-2xl font-semibold">{analytics.byPriority?.[priority] ?? 0}</p>
                </div>
              ))}
            </div>
          </section>
          <section aria-labelledby="recent-tasks-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 id="recent-tasks-title" className="font-semibold">Recent tasks</h2>
            {analytics.recentTasks?.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {analytics.recentTasks.map((task) => (
                  <li key={task._id} className="flex items-center justify-between gap-4 py-3">
                    <span className="truncate font-medium">{task.title}</span>
                    <span className="shrink-0 text-sm capitalize text-slate-500">{task.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No recent tasks.</p>
            )}
          </section>
        </>
      )}
    </section>
  );
}
