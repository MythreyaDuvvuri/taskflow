import { CheckCircle2, CircleAlert, X } from 'lucide-react';
import { useEffect } from 'react';

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(onDismiss, 4000);
    return () => window.clearTimeout(timeoutId);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  return (
    <div className="fixed right-4 top-4 z-50 w-[min(calc(100vw-2rem),24rem)]" role={isSuccess ? 'status' : 'alert'} aria-live="polite">
      <div className={`tf-card flex items-start gap-3 border-2 p-4 shadow-lg ${isSuccess ? 'border-emerald-500 bg-emerald-50' : 'border-rose-500 bg-rose-50'}`}>
        {isSuccess ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={18} aria-hidden="true" /> : <CircleAlert className="mt-0.5 shrink-0 text-rose-600" size={18} aria-hidden="true" />}
        <p className={`min-w-0 flex-1 break-words text-sm ${isSuccess ? 'text-emerald-800' : 'text-rose-800'}`}>{toast.message}</p>
        <button type="button" aria-label="Dismiss notification" title="Dismiss" onClick={onDismiss} className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
