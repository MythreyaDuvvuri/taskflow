import { Inbox, LoaderCircle, SearchX } from 'lucide-react';

export default function StatePanel({ kind = 'empty', title, message, children }) {
  const isLoading = kind === 'loading';
  const Icon = isLoading ? LoaderCircle : kind === 'no-results' ? SearchX : Inbox;

  return (
    <div role={isLoading ? 'status' : undefined} aria-live={isLoading ? 'polite' : undefined} className="tf-card flex min-h-40 flex-col items-center justify-center p-8 text-center">
      <Icon className={isLoading ? 'animate-spin text-brand-600' : 'text-slate-400'} size={28} aria-hidden="true" />
      <p className="mt-3 font-medium text-slate-900">{title}</p>
      {message && <p className="mt-1 max-w-md text-sm text-slate-600">{message}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
