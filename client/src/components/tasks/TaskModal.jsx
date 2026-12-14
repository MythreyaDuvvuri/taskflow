import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import TaskForm from './TaskForm.jsx';
import useFocusTrap from '../ui/useFocusTrap.js';

export default function TaskModal({ value, error, isEditing, disabled, onChange, onSubmit, onClose }) {
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef, true);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !disabled) onClose();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [disabled, onClose]);

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto bg-slate-900/50 p-4 sm:p-6" role="presentation">
      <div className="flex min-h-full items-center justify-center">
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="task-modal-title" className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id="task-modal-title" className="text-xl font-semibold tracking-tight">{isEditing ? 'Edit task' : 'New task'}</h2>
              <p className="mt-1 text-sm text-slate-500">{isEditing ? 'Update the details for this task.' : 'Add a task to your active list.'}</p>
            </div>
            <button type="button" aria-label="Close task form" title="Close" onClick={onClose} disabled={disabled} className="tf-button rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <TaskForm value={value} error={error} isEditing={isEditing} disabled={disabled} onChange={onChange} onSubmit={onSubmit} onCancel={onClose} modal />
        </div>
      </div>
    </div>
  );
}
