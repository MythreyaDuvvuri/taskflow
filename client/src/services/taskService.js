import api from './api.js';

function unwrap(response) {
  return response.data.data;
}

export async function listTasks(params = {}) {
  return unwrap(await api.get('/tasks', { params }));
}

export async function getTask(taskId) {
  return unwrap(await api.get(`/tasks/${encodeURIComponent(taskId)}`));
}

export async function createTask(task) {
  return unwrap(await api.post('/tasks', task));
}

export async function updateTask(taskId, task) {
  return unwrap(await api.put(`/tasks/${encodeURIComponent(taskId)}`, task));
}

export async function updateTaskStatus(taskId, status) {
  return unwrap(await api.patch(`/tasks/${encodeURIComponent(taskId)}/status`, { status }));
}

export async function deleteTask(taskId) {
  return unwrap(await api.delete(`/tasks/${encodeURIComponent(taskId)}`));
}

export async function listDeletedTasks() {
  return unwrap(await api.get('/tasks/trash'));
}

export async function restoreTask(taskId) {
  return unwrap(await api.patch(`/tasks/${encodeURIComponent(taskId)}/restore`));
}

export async function permanentlyDeleteTask(taskId) {
  return unwrap(await api.delete(`/tasks/${encodeURIComponent(taskId)}/permanent`));
}

export async function emptyTrash() {
  return unwrap(await api.delete('/tasks/trash'));
}

export async function getDashboardAnalytics() {
  return unwrap(await api.get('/dashboard/analytics'));
}
