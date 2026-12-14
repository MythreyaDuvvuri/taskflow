import { useEffect, useRef } from 'react';
import { Save, X } from 'lucide-react';

const emptyTask = {
  title: '',
  description: '',
  priority: 'medium',
  category: 'General',
  dueDate: '',
};

export function taskFormValues(task) {
  if (!task) return emptyTask;

  return {
    title: task.title || '',
    description: task.description || '',
    priority: task.priority || 'medium',
    category: task.category || 'General',
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  };
}

export function validateTaskForm(value) {
  if (!value.title.trim()) return 'Title is required.';
  if (!['low', 'medium', 'high'].includes(value.priority)) return 'Choose a valid priority.';
  if (!['General', 'Work', 'Personal', 'Study'].includes(value.category)) return 'Choose a valid category.';
  if (value.dueDate && Number.isNaN(Date.parse(value.dueDate))) return 'Due date must be valid.';
  return '';
}

export default function TaskForm({ value, error, isEditing, disabled, onChange, onSubmit, onCancel, modal = false }) {
  const titleRef = useRef(null);

  useEffect(() => {
    if (error) titleRef.current?.focus();
  }, [error]);

  const titleInvalid = Boolean(error && error.includes('Title'));
  const priorityInvalid = Boolean(error && error.includes('priority'));
  const categoryInvalid = Boolean(error && error.includes('category'));
  const dueDateInvalid = Boolean(error && error.includes('Due date'));

  return (
    <form onSubmit={onSubmit} aria-busy={disabled} className={`grid gap-5 ${modal ? '' : 'tf-card p-4 sm:p-6'}`}>
      {!modal && <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{isEditing ? 'Edit task' : 'Add a task'}</h2>
        {isEditing && <button type="button" onClick={onCancel} className="tf-button rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X size={14} aria-hidden="true" /> Cancel</button>}
      </div>}
      <label className="grid gap-1 text-sm font-medium" htmlFor="task-title">
        Title
        <input ref={titleRef} id="task-title" required autoFocus={modal} aria-invalid={titleInvalid} aria-describedby={error ? 'task-form-error' : undefined} value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} className={`rounded-lg border px-3 py-2 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 ${titleInvalid ? 'border-rose-500 bg-rose-50' : 'border-slate-300'}`} />
      </label>
      <label className="grid gap-1 text-sm font-medium" htmlFor="task-description">
        Description
        <textarea id="task-description" aria-describedby={error ? 'task-form-error' : undefined} value={value.description} onChange={(event) => onChange({ ...value, description: event.target.value })} rows="3" className="rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
      </label>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <label className="grid gap-1 text-sm font-medium" htmlFor="task-priority">
          Priority
          <select id="task-priority" aria-invalid={priorityInvalid} aria-describedby={error ? 'task-form-error' : undefined} value={value.priority} onChange={(event) => onChange({ ...value, priority: event.target.value })} className={`rounded-lg border px-3 py-2 font-normal outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 ${priorityInvalid ? 'border-rose-500 bg-rose-50' : 'border-slate-300'}`}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="task-category">
          Category
          <select id="task-category" aria-invalid={categoryInvalid} aria-describedby={error ? 'task-form-error' : undefined} value={value.category} onChange={(event) => onChange({ ...value, category: event.target.value })} className={`rounded-lg border px-3 py-2 font-normal outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 ${categoryInvalid ? 'border-rose-500 bg-rose-50' : 'border-slate-300'}`}>
            <option>General</option><option>Work</option><option>Personal</option><option>Study</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="task-due-date">
          Due date
          <input id="task-due-date" type="date" aria-invalid={dueDateInvalid} aria-describedby={error ? 'task-form-error' : undefined} value={value.dueDate} onChange={(event) => onChange({ ...value, dueDate: event.target.value })} className={`rounded-lg border px-3 py-2 font-normal outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 ${dueDateInvalid ? 'border-rose-500 bg-rose-50' : 'border-slate-300'}`} />
        </label>
      </div>
      {error && <p id="task-form-error" role="alert" aria-live="assertive" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        {modal && <button type="button" onClick={onCancel} disabled={disabled} className="tf-button tf-button-secondary px-4">Cancel</button>}
        <button type="submit" disabled={disabled} className="tf-button tf-button-primary px-4">
          {isEditing && <Save size={15} aria-hidden="true" />}
          {disabled ? 'Saving...' : isEditing ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
