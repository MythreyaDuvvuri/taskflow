function formatDueDate(dueDate) {
  if (!dueDate) return 'No due date';

  return `Due ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(dueDate))}`;
}

const groupOptions = {
  status: ['pending', 'completed'],
  priority: ['high', 'medium', 'low'],
  category: ['General', 'Work', 'Personal', 'Study'],
};

function groupedTasks(tasks, groupBy) {
  if (!groupBy) return [{ key: 'all', label: '', tasks }];

  return groupOptions[groupBy]
    .map((key) => ({
      key,
      label: key[0].toUpperCase() + key.slice(1),
      tasks: tasks.filter((task) => task[groupBy] === key),
    }))
    .filter((group) => group.tasks.length > 0);
}

function TaskItem({ task, activeAction, onStatusChange, onDelete, onEdit }) {
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className={task.status === 'completed' ? 'line-clamp-2 break-words text-slate-500 line-through' : 'line-clamp-2 break-words font-medium text-slate-900'}>
          {task.title}
        </p>
        {task.description && <p className="mt-1 line-clamp-3 break-words text-sm text-slate-600">{task.description}</p>}
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full bg-slate-100 px-2 py-1 capitalize">{task.status}</span>
          <span className="rounded-full bg-slate-100 px-2 py-1 capitalize">{task.priority}</span>
          <span className="rounded-full bg-slate-100 px-2 py-1">{task.category}</span>
          <span className="rounded-full bg-slate-100 px-2 py-1">{formatDueDate(task.dueDate)}</span>
        </div>
      </div>
      <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
        <button type="button" disabled={Boolean(activeAction)} onClick={() => onStatusChange(task)} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none">
          {activeAction === `status:${task._id}` ? 'Saving...' : task.status === 'completed' ? 'Reopen' : 'Complete'}
        </button>
        <button type="button" disabled={Boolean(activeAction)} onClick={() => onEdit(task)} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none">
          Edit
        </button>
        <button type="button" disabled={Boolean(activeAction)} onClick={() => onDelete(task._id)} className="min-w-0 flex-1 rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none">
          {activeAction === `delete:${task._id}` ? 'Moving...' : 'Delete'}
        </button>
      </div>
    </li>
  );
}

export default function TaskList({ tasks, emptyMessage = 'No tasks yet. Add your first task above.', groupBy = '', activeAction, onStatusChange, onDelete, onEdit }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600 sm:p-10">
        <p className="font-medium text-slate-900">No tasks to show</p>
        <p className="mt-2 break-words">{emptyMessage}</p>
      </div>
    );
  }

  const groups = groupedTasks(tasks, groupBy);
  if (!groupBy) {
    return (
      <ul aria-label="Tasks" className="grid gap-3">
        {tasks.map((task) => <TaskItem key={task._id} task={task} activeAction={activeAction} onStatusChange={onStatusChange} onDelete={onDelete} onEdit={onEdit} />)}
      </ul>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`task-group-${group.key}`}>
          <h2 id={`task-group-${group.key}`} className="mb-3 text-lg font-semibold">{group.label}</h2>
          <ul aria-label={`${group.label} tasks`} className="grid gap-3">
            {group.tasks.map((task) => <TaskItem key={task._id} task={task} activeAction={activeAction} onStatusChange={onStatusChange} onDelete={onDelete} onEdit={onEdit} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}
