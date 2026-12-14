import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, RotateCcw, Trash2 } from 'lucide-react';
import { apiErrorMessage } from '../services/api.js';
import { listDeletedTasks, permanentlyDeleteTask, restoreTask } from '../services/taskService.js';
import ClearFilterButton from '../components/tasks/ClearFilterButton.jsx';
import Toast from '../components/ui/Toast.jsx';
import StatePanel from '../components/ui/StatePanel.jsx';
import ConfirmationDialog from '../components/ui/ConfirmationDialog.jsx';

const filterGroups = [
  { label: 'Status', options: [{ label: 'Pending', value: 'pending' }, { label: 'Completed', value: 'completed' }] },
  { label: 'Category', options: [{ label: 'General', value: 'General' }, { label: 'Work', value: 'Work' }, { label: 'Personal', value: 'Personal' }, { label: 'Study', value: 'Study' }] },
  { label: 'Priority', options: [{ label: 'Low', value: 'low' }, { label: 'Medium', value: 'medium' }, { label: 'High', value: 'high' }] },
];

const sortOptions = [
  { label: 'Created', value: 'createdAt' },
  { label: 'Due date', value: 'dueDate' },
  { label: 'Priority', value: 'priority' },
];

const groupOptions = [
  { label: 'None', value: '' },
  { label: 'Status', value: 'status' },
  { label: 'Priority', value: 'priority' },
  { label: 'Category', value: 'category' },
];

function ButtonGroup({ label, options, value, onChange, onClear }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        {options.map((option) => (
          <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(value === option.value ? '' : option.value)} className={value === option.value ? 'rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white' : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:text-slate-900'}>
            {option.label}
          </button>
        ))}
        <ClearFilterButton label={`Clear ${label.toLowerCase()} filter`} onClick={onClear} />
      </div>
    </fieldset>
  );
}

function CompactChoice({ label, options, value, onChange, onClear }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</legend>
      <div className="flex items-center gap-1.5">
        <div className="flex flex-wrap rounded-lg border border-slate-200 bg-white p-1">
          {options.map((option) => (
            <button key={option.value || option.label} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)} className={value === option.value ? 'rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white' : 'rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'}>
              {option.label}
            </button>
          ))}
        </div>
        <ClearFilterButton label={`Clear ${label.toLowerCase()}`} onClick={onClear} />
      </div>
    </fieldset>
  );
}

function formatDate(value) {
  if (!value) return 'No date';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

function sortDeletedTasks(tasks, sortBy, sortOrder) {
  const priorityOrder = { high: 3, medium: 2, low: 1 };
  return [...tasks].sort((left, right) => {
    let comparison;
    if (sortBy === 'priority') comparison = priorityOrder[left.priority] - priorityOrder[right.priority];
    else if (sortBy === 'dueDate') comparison = (left.dueDate ? new Date(left.dueDate).getTime() : Number.POSITIVE_INFINITY) - (right.dueDate ? new Date(right.dueDate).getTime() : Number.POSITIVE_INFINITY);
    else comparison = new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
    return comparison * (sortOrder === 'asc' ? 1 : -1);
  });
}

function TaskCard({ task, activeAction, onRestore, onPermanentDelete }) {
  return (
    <li className="tf-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="line-clamp-2 break-words font-medium text-slate-900">{task.title}</h3>
          {task.description && <p className="mt-1 line-clamp-3 break-words text-sm text-slate-600">{task.description}</p>}
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-2 py-1 capitalize">{task.status}</span>
            <span className="rounded-full bg-slate-100 px-2 py-1 capitalize">{task.priority}</span>
            <span className="rounded-full bg-slate-100 px-2 py-1">{task.category}</span>
            <span className="rounded-full bg-slate-100 px-2 py-1">Due: {formatDate(task.dueDate)}</span>
            <span className="rounded-full bg-rose-50 px-2 py-1 text-rose-700">Deleted: {formatDate(task.deletedAt)}</span>
          </div>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
          <button type="button" disabled={Boolean(activeAction)} onClick={() => onRestore(task._id)} className="tf-button tf-button-secondary flex-1 sm:flex-none">
            <RotateCcw size={15} aria-hidden="true" />
            {activeAction === `restore:${task._id}` ? 'Restoring...' : 'Restore'}
          </button>
          <button type="button" disabled={Boolean(activeAction)} onClick={() => onPermanentDelete(task)} className="tf-button tf-button-danger flex-1 sm:flex-none">
            <Trash2 size={15} aria-hidden="true" />
            Delete permanently
          </button>
        </div>
      </div>
    </li>
  );
}

export default function TrashPage() {
  const [deletedTasks, setDeletedTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [dueFrom, setDueFrom] = useState('');
  const [dueTo, setDueTo] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [groupBy, setGroupBy] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [activeAction, setActiveAction] = useState('');
  const [permanentCandidate, setPermanentCandidate] = useState(null);
  const [toast, setToast] = useState(null);

  function showToast(type, toastMessage) {
    setToast({ type, message: toastMessage });
  }

  async function loadTrash() {
    setIsLoading(true);
    try {
      const tasks = await listDeletedTasks();
      setDeletedTasks(tasks.filter((task) => task.isDeleted === true));
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'Unable to load Recently Deleted.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadTrash(); }, []);

  const visibleTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = deletedTasks.filter((task) => {
      const dueDate = task.dueDate ? task.dueDate.slice(0, 10) : '';
      return (!normalizedSearch || task.title.toLowerCase().includes(normalizedSearch))
        && (!status || task.status === status)
        && (!category || task.category === category)
        && (!priority || task.priority === priority)
        && (!dueFrom || (dueDate && dueDate >= dueFrom))
        && (!dueTo || (dueDate && dueDate <= dueTo));
    });
    return sortDeletedTasks(filtered, sortBy, sortOrder);
  }, [deletedTasks, search, status, category, priority, dueFrom, dueTo, sortBy, sortOrder]);

  const groups = useMemo(() => {
    if (!groupBy) return [{ key: 'all', label: '', tasks: visibleTasks }];
    const values = groupBy === 'status' ? ['pending', 'completed'] : groupBy === 'priority' ? ['high', 'medium', 'low'] : ['General', 'Work', 'Personal', 'Study'];
    return values.map((value) => ({ key: value, label: value[0].toUpperCase() + value.slice(1), tasks: visibleTasks.filter((task) => task[groupBy] === value) })).filter((group) => group.tasks.length > 0);
  }, [groupBy, visibleTasks]);

  const hasCriteria = search || status || category || priority || dueFrom || dueTo || sortBy !== 'createdAt' || sortOrder !== 'desc' || groupBy;

  function clearAll() {
    setSearch(''); setStatus(''); setCategory(''); setPriority(''); setDueFrom(''); setDueTo(''); setSortBy('createdAt'); setSortOrder('desc'); setGroupBy('');
  }

  async function handleRestore(taskId) {
    setActiveAction(`restore:${taskId}`);
    try {
      await restoreTask(taskId);
      setDeletedTasks((tasks) => tasks.filter((task) => task._id !== taskId));
      setMessage('Task restored successfully.');
      showToast('success', 'Task restored successfully.');
      window.dispatchEvent(new Event('taskflow:tasks-changed'));
    } catch (requestError) {
      const errorMessage = apiErrorMessage(requestError, 'Unable to restore the task.');
      setMessage(errorMessage);
      showToast('error', errorMessage);
    } finally { setActiveAction(''); }
  }

  async function handlePermanentDelete() {
    if (!permanentCandidate) return;
    const taskId = permanentCandidate._id;
    setActiveAction(`permanent:${taskId}`);
    try {
      await permanentlyDeleteTask(taskId);
      setDeletedTasks((tasks) => tasks.filter((task) => task._id !== taskId));
      setMessage('Task permanently deleted.');
      showToast('success', 'Task permanently deleted.');
      setPermanentCandidate(null);
    } catch (requestError) {
      const errorMessage = apiErrorMessage(requestError, 'Unable to permanently delete the task.');
      setMessage(errorMessage);
      showToast('error', errorMessage);
    } finally { setActiveAction(''); }
  }

  return (
    <section aria-labelledby="trash-title" className="space-y-6">
      <div>
        <h1 id="trash-title" className="text-2xl font-semibold tracking-tight">Recently Deleted</h1>
        <p className="mt-2 text-sm text-slate-600">Restore tasks or permanently remove them from your account.</p>
      </div>
      <div>
        <label htmlFor="trash-search" className="text-sm font-medium text-slate-700">Search deleted tasks</label>
        <input id="trash-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {filterGroups.map((group) => <ButtonGroup key={group.label} {...group} value={{ Status: status, Category: category, Priority: priority }[group.label]} onChange={{ Status: setStatus, Category: setCategory, Priority: setPriority }[group.label]} onClear={() => ({ Status: setStatus, Category: setCategory, Priority: setPriority }[group.label])('')} />)}
      </div>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <div className="flex items-end gap-1.5"><label htmlFor="trash-due-from" className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Due after<input id="trash-due-from" type="date" value={dueFrom} onChange={(event) => setDueFrom(event.target.value)} className="w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal normal-case tracking-normal" /></label><ClearFilterButton label="Clear due after filter" onClick={() => setDueFrom('')} /></div>
        <div className="flex items-end gap-1.5"><label htmlFor="trash-due-to" className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Due before<input id="trash-due-to" type="date" value={dueTo} onChange={(event) => setDueTo(event.target.value)} className="w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal normal-case tracking-normal" /></label><ClearFilterButton label="Clear due before filter" onClick={() => setDueTo('')} /></div>
        <CompactChoice label="Sort by" options={sortOptions} value={sortBy} onChange={setSortBy} onClear={() => { setSortBy('createdAt'); setSortOrder('desc'); }} />
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Sort order<button type="button" aria-label="Toggle sort order" title={sortOrder === 'desc' ? 'Descending order' : 'Ascending order'} onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">{sortOrder === 'desc' ? <ArrowDown size={16} aria-hidden="true" /> : <ArrowUp size={16} aria-hidden="true" />}</button></label>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <CompactChoice label="Group by" options={groupOptions} value={groupBy} onChange={setGroupBy} onClear={() => setGroupBy('')} />
        <button type="button" onClick={clearAll} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Clear All Filters</button>
      </div>
      {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
      {isLoading ? <StatePanel kind="loading" title="Loading Recently Deleted..." message="Fetching deleted tasks." />
        : error ? <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-rose-800"><p>{error}</p><button type="button" onClick={loadTrash} className="mt-4 rounded-lg border border-rose-300 px-3 py-2 text-sm font-medium">Try again</button></div>
          : deletedTasks.length === 0 ? <StatePanel title="Recently Deleted is empty" message="Deleted tasks will appear here." />
            : visibleTasks.length === 0 ? <StatePanel kind="no-results" title="No deleted tasks match" message={hasCriteria ? 'Try adjusting or clearing your filters.' : 'No deleted tasks are available.'} />
              : <div className="space-y-6">{groups.map((group) => <section key={group.key} aria-labelledby={`trash-group-${group.key}`}><h2 id={`trash-group-${group.key}`} className={group.label ? 'mb-3 text-lg font-semibold' : 'sr-only'}>{group.label || 'Deleted tasks'}</h2><ul aria-label={`${group.label || 'Deleted'} tasks`} className="grid gap-3">{group.tasks.map((task) => <TaskCard key={task._id} task={task} activeAction={activeAction} onRestore={handleRestore} onPermanentDelete={setPermanentCandidate} />)}</ul></section>)}</div>}
      {permanentCandidate && <ConfirmationDialog title="Delete permanently?" message={`This action cannot be undone and will permanently remove “${permanentCandidate.title}”.`} confirmLabel="Delete permanently" busy={Boolean(activeAction)} onConfirm={handlePermanentDelete} onCancel={() => setPermanentCandidate(null)} />}
    </section>
  );
}
