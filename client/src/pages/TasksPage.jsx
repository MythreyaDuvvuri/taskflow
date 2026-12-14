import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RefreshCw } from 'lucide-react';
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService.js';
import { apiErrorMessage } from '../services/api.js';
import TaskList from '../components/tasks/TaskList.jsx';
import { taskFormValues, validateTaskForm } from '../components/tasks/TaskForm.jsx';
import TaskModal from '../components/tasks/TaskModal.jsx';
import ClearFilterButton from '../components/tasks/ClearFilterButton.jsx';
import Toast from '../components/ui/Toast.jsx';
import StatePanel from '../components/ui/StatePanel.jsx';
import ConfirmationDialog from '../components/ui/ConfirmationDialog.jsx';

function notifyTaskMutation() {
  window.dispatchEvent(new Event('taskflow:tasks-changed'));
}

function taskFormValuesForView(categoryView) {
  return {
    ...taskFormValues(),
    ...(categoryView ? { category: categoryView } : {}),
  };
}

const filterGroups = [
  {
    label: 'Status',
    options: [{ label: 'Pending', value: 'pending' }, { label: 'Completed', value: 'completed' }],
  },
  {
    label: 'Category',
    options: [{ label: 'General', value: 'General' }, { label: 'Work', value: 'Work' }, { label: 'Personal', value: 'Personal' }, { label: 'Study', value: 'Study' }],
  },
  {
    label: 'Priority',
    options: [{ label: 'Low', value: 'low' }, { label: 'Medium', value: 'medium' }, { label: 'High', value: 'high' }],
  },
];

function FilterButtonGroup({ label, options, value, onChange, onClear }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(value === option.value ? '' : option.value)}
            className={value === option.value
              ? 'rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm'
              : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:text-slate-900'}
          >
            {option.label}
          </button>
        ))}
        <ClearFilterButton label={`Clear ${label.toLowerCase()} filter`} onClick={onClear} />
      </div>
    </fieldset>
  );
}

const sortOptions = [
  { label: 'Created', value: 'createdAt' },
  { label: 'Due date', value: 'dueDate' },
  { label: 'Priority', value: 'priority' },
];

function SortControl({ value, onChange, onClear }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Sort by</legend>
      <div className="flex items-center gap-1.5">
        <div className="flex flex-wrap rounded-lg border border-slate-200 bg-white p-1">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={value === option.value}
              onClick={() => onChange(option.value)}
              className={value === option.value
                ? 'rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white'
                : 'rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900'}
            >
              {option.label}
            </button>
          ))}
        </div>
        <ClearFilterButton label="Clear sort" onClick={onClear} />
      </div>
    </fieldset>
  );
}

const groupOptions = [
  { label: 'None', value: '' },
  { label: 'Status', value: 'status' },
  { label: 'Priority', value: 'priority' },
  { label: 'Category', value: 'category' },
];

function GroupControl({ value, onChange, onClear }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Group by</legend>
      <div className="flex items-center gap-1.5">
        <div className="flex flex-wrap rounded-lg border border-slate-200 bg-white p-1">
          {groupOptions.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={value === option.value}
              onClick={() => onChange(option.value)}
              className={value === option.value
                ? 'rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white'
                : 'rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900'}
            >
              {option.label}
            </button>
          ))}
        </div>
        <ClearFilterButton label="Clear grouping" onClick={onClear} />
      </div>
    </fieldset>
  );
}

export default function TasksPage({ statusView = '', categoryView = '' }) {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(statusView);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(categoryView);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [dueFromFilter, setDueFromFilter] = useState('');
  const [dueToFilter, setDueToFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [groupBy, setGroupBy] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [formValue, setFormValue] = useState(taskFormValuesForView(categoryView));
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeAction, setActiveAction] = useState('');
  const [message, setMessage] = useState('');
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [toast, setToast] = useState(null);

  function showToast(type, toastMessage) {
    setToast({ type, message: toastMessage });
  }

  async function refreshTasks(filters = { search, status: statusFilter, priority: priorityFilter, category: categoryFilter, dueFrom: dueFromFilter, dueTo: dueToFilter, sortBy, sortOrder }) {
    setIsLoading(true);
    try {
      const params = {
        ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.dueFrom ? { dueFrom: filters.dueFrom } : {}),
        ...(filters.dueTo ? { dueTo: filters.dueTo } : {}),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };
      setTasks(await listTasks(params));
      setLoadError('');
      setMessage('');
    } catch (error) {
      setLoadError(apiErrorMessage(error, 'Unable to load tasks.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refreshTasks();
  }, [search, statusFilter, priorityFilter, categoryFilter, dueFromFilter, dueToFilter, sortBy, sortOrder]);

  useEffect(() => {
    setStatusFilter(statusView);
    setCategoryFilter(categoryView);
    if (!editingTask) setFormValue(taskFormValuesForView(categoryView));
  }, [statusView, categoryView]);

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateTaskForm(formValue);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError('');

    const action = editingTask ? `edit:${editingTask._id}` : 'create';
    setActiveAction(action);
    try {
      const payload = { ...formValue, title: formValue.title.trim(), dueDate: formValue.dueDate || null };
      if (editingTask) await updateTask(editingTask._id, payload);
      else await createTask(payload);
      notifyTaskMutation();
      showToast('success', editingTask ? 'Task updated successfully.' : 'Task created successfully.');
      setEditingTask(null);
      setIsTaskModalOpen(false);
      setFormValue(taskFormValuesForView(categoryView));
      await refreshTasks();
    } catch (error) {
      const errorMessage = apiErrorMessage(error, editingTask ? 'Unable to update the task.' : 'Unable to create the task.');
      setMessage(errorMessage);
      showToast('error', errorMessage);
    } finally {
      setActiveAction('');
    }
  }

  function handleEdit(task) {
    setEditingTask(task);
    setFormValue(taskFormValues(task));
    setFormError('');
    setMessage('');
    setIsTaskModalOpen(true);
  }

  function handleNewTask() {
    setEditingTask(null);
    setFormValue(taskFormValuesForView(categoryView));
    setFormError('');
    setMessage('');
    setIsTaskModalOpen(true);
  }

  function handleCloseTaskModal() {
    if (activeAction) return;
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setFormValue(taskFormValuesForView(categoryView));
    setFormError('');
  }

  async function handleStatusChange(task) {
    setActiveAction(`status:${task._id}`);
    try {
      const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
      await updateTaskStatus(task._id, nextStatus);
      notifyTaskMutation();
      showToast('success', nextStatus === 'completed' ? 'Task marked as completed.' : 'Task reopened successfully.');
      await refreshTasks();
    } catch (error) {
      const errorMessage = apiErrorMessage(error, 'Unable to update the task status.');
      setMessage(errorMessage);
      showToast('error', errorMessage);
    } finally {
      setActiveAction('');
    }
  }

  async function handleDelete(taskId) {
    setActiveAction(`delete:${taskId}`);
    try {
      await deleteTask(taskId);
      notifyTaskMutation();
      showToast('success', 'Task moved to Recently Deleted.');
      await refreshTasks();
    } catch (error) {
      const errorMessage = apiErrorMessage(error, 'Unable to move the task to Trash.');
      setMessage(errorMessage);
      showToast('error', errorMessage);
    } finally {
      setActiveAction('');
      setDeleteCandidate(null);
    }
  }

  function handleClearFilters() {
    setSearch('');
    setStatusFilter(statusView);
    setPriorityFilter('');
    setCategoryFilter(categoryView);
    setDueFromFilter('');
    setDueToFilter('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setGroupBy('');
  }

  const activeQueryParts = [
    search.trim() && `Title: ${search.trim()}`,
    statusFilter && `Status: ${statusFilter}`,
    priorityFilter && `Priority: ${priorityFilter}`,
    categoryFilter && `Category: ${categoryFilter}`,
    dueFromFilter && `Due from: ${dueFromFilter}`,
    dueToFilter && `Due to: ${dueToFilter}`,
    (sortBy !== 'createdAt' || sortOrder !== 'desc') && `Sort: ${sortBy} (${sortOrder})`,
    groupBy && `Grouped by: ${groupBy}`,
  ].filter(Boolean);
  const emptyTaskMessage = activeQueryParts.length > 0
    ? 'Try adjusting or clearing the current filters.'
    : 'Add your first task above to get started.';

  return (
    <section aria-labelledby="tasks-title" className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 id="tasks-title" className="text-2xl font-semibold tracking-tight">
          {categoryView ? `${categoryView} tasks` : statusView ? `${statusView[0].toUpperCase()}${statusView.slice(1)} tasks` : 'Tasks'}
        </h1>
        <button type="button" onClick={handleNewTask} className="tf-button tf-button-primary shrink-0">
          <Plus size={16} aria-hidden="true" />
          New Task
        </button>
      </div>
      <p className="-mt-4 text-sm text-slate-600">
        {categoryView ? `Your ${categoryView.toLowerCase()} tasks.` : statusView ? `Your ${statusView} tasks.` : 'A simple API-backed task list.'}
      </p>

      <div>
        <label htmlFor="task-search" className="text-sm font-medium text-slate-700">Search tasks by title</label>
        <input
          id="task-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title"
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <FilterButtonGroup label="Status" options={filterGroups[0].options} value={statusFilter} onChange={setStatusFilter} onClear={() => setStatusFilter('')} />
        <FilterButtonGroup label="Category" options={filterGroups[1].options} value={categoryFilter} onChange={setCategoryFilter} onClear={() => setCategoryFilter('')} />
        <FilterButtonGroup label="Priority" options={filterGroups[2].options} value={priorityFilter} onChange={setPriorityFilter} onClear={() => setPriorityFilter('')} />
      </div>

      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <div className="flex items-end gap-1.5">
          <label htmlFor="task-due-from-filter" className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Due after
            <input id="task-due-from-filter" type="date" value={dueFromFilter} onChange={(event) => setDueFromFilter(event.target.value)} className="w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal normal-case tracking-normal text-slate-700 outline-none transition hover:border-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </label>
          <ClearFilterButton label="Clear due after filter" onClick={() => setDueFromFilter('')} />
        </div>
        <div className="flex items-end gap-1.5">
          <label htmlFor="task-due-to-filter" className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Due before
            <input id="task-due-to-filter" type="date" value={dueToFilter} onChange={(event) => setDueToFilter(event.target.value)} className="w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal normal-case tracking-normal text-slate-700 outline-none transition hover:border-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </label>
          <ClearFilterButton label="Clear due before filter" onClick={() => setDueToFilter('')} />
        </div>
        <SortControl value={sortBy} onChange={setSortBy} onClear={() => { setSortBy('createdAt'); setSortOrder('desc'); }} />
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Sort order
          <button type="button" aria-label={`Switch to ${sortOrder === 'desc' ? 'ascending' : 'descending'} order`} title={sortOrder === 'desc' ? 'Descending order' : 'Ascending order'} onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-400 hover:text-slate-900">
            {sortOrder === 'desc' ? <ArrowDown size={16} aria-hidden="true" /> : <ArrowUp size={16} aria-hidden="true" />}
          </button>
        </label>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <GroupControl value={groupBy} onChange={setGroupBy} onClear={() => setGroupBy('')} />
        <button type="button" onClick={handleClearFilters} className="tf-button tf-button-secondary py-1.5">
          Clear All Filters
        </button>
      </div>

      {activeQueryParts.length > 0 && (
        <p role="status" aria-live="polite" className="text-sm text-slate-600">
          Active query: {activeQueryParts.join(' · ')}
        </p>
      )}

      {message && <p role="alert" className="text-sm text-rose-700">{message}</p>}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
      {isTaskModalOpen && (
        <TaskModal
          value={formValue}
          error={formError}
          isEditing={Boolean(editingTask)}
          disabled={Boolean(activeAction)}
          onChange={(nextValue) => { setFormValue(nextValue); setFormError(''); }}
          onSubmit={handleSubmit}
          onClose={handleCloseTaskModal}
        />
      )}
      {deleteCandidate && <ConfirmationDialog title="Move task to Recently Deleted?" message="You can restore this task later from Recently Deleted." confirmLabel="Move to Recently Deleted" busy={Boolean(activeAction)} onConfirm={() => handleDelete(deleteCandidate)} onCancel={() => setDeleteCandidate(null)} />}
      {isLoading ? (
        <StatePanel kind="loading" title="Loading tasks..." message="Fetching your latest task list." />
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-rose-800">
          <p>{loadError}</p>
          <button type="button" onClick={refreshTasks} className="tf-button tf-button-secondary mt-4 border-rose-300"><RefreshCw size={15} aria-hidden="true" /> Try again</button>
        </div>
      ) : (
        <TaskList
          tasks={tasks}
          emptyMessage={emptyTaskMessage}
          groupBy={groupBy}
          activeAction={activeAction}
          onStatusChange={handleStatusChange}
          onDelete={setDeleteCandidate}
          onEdit={handleEdit}
        />
      )}
    </section>
  );
}
