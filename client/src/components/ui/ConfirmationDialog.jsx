import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import useFocusTrap from './useFocusTrap.js';

export default function ConfirmationDialog({ title, message, confirmLabel, busy = false, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef, true);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) onCancel();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus();
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [busy, onCancel]);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/50 p-6" role="presentation">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="confirmation-dialog-title" className="tf-dialog-panel tf-card w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600"><AlertTriangle size={18} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <h2 id="confirmation-dialog-title" className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 break-words text-sm text-slate-600">{message}</p>
          </div>
          <button type="button" aria-label="Close confirmation" title="Close" onClick={onCancel} disabled={busy} className="tf-button rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={16} aria-hidden="true" /></button>
        </div>
        <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button ref={cancelRef} type="button" onClick={onCancel} disabled={busy} className="tf-button tf-button-secondary">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={busy} className="tf-button bg-rose-600 text-white hover:bg-rose-700">{busy ? 'Working...' : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
