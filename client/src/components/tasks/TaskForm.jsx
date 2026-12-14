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
  return (
    <form onSubmit={onSubmit} className={`grid gap-5 ${modal ? '' : 'rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'}`}>
      {!modal && <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{isEditing ? 'Edit task' : 'Add a task'}</h2>
        {isEditing && <button type="button" onClick={onCancel} className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900">Cancel</button>}
      </div>}
      <label className="grid gap-1 text-sm font-medium" htmlFor="task-title">
        Title
        <input id="task-title" required aria-invalid={Boolean(error)} value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
      </label>
      <label className="grid gap-1 text-sm font-medium" htmlFor="task-description">
        Description
        <textarea id="task-description" value={value.description} onChange={(event) => onChange({ ...value, description: event.target.value })} rows="3" className="rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
      </label>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <label className="grid gap-1 text-sm font-medium" htmlFor="task-priority">
          Priority
          <select id="task-priority" value={value.priority} onChange={(event) => onChange({ ...value, priority: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200">
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="task-category">
          Category
          <select id="task-category" value={value.category} onChange={(event) => onChange({ ...value, category: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200">
            <option>General</option><option>Work</option><option>Personal</option><option>Study</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="task-due-date">
          Due date
          <input id="task-due-date" type="date" value={value.dueDate} onChange={(event) => onChange({ ...value, dueDate: event.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        {modal && <button type="button" onClick={onCancel} disabled={disabled} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">Cancel</button>}
        <button type="submit" disabled={disabled} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
          {disabled ? 'Saving...' : isEditing ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
