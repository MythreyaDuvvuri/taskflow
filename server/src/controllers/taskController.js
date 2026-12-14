import Task from '../models/Task.js';
import { HttpError } from '../middleware/errorMiddleware.js';
import { successResponse } from '../utils/apiResponse.js';

const activeTaskFilter = { isDeleted: { $ne: true } };
const taskFields = ['title', 'description', 'dueDate', 'status', 'priority', 'category'];
const taskEnums = {
  status: ['pending', 'completed'],
  priority: ['low', 'medium', 'high'],
  category: ['General', 'Work', 'Personal', 'Study'],
};

function isValidDateString(value) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) return false;

  const dateParts = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
  if (!dateParts) return true;

  const [, yearText, monthText, dayText] = dateParts;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1];
}

function validateTaskBody(body, { allowedFields = taskFields, requiredFields = [] } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  const fields = Object.keys(body);
  if (fields.length === 0) return 'Request body must include task data.';

  if (fields.some((field) => field === 'isDeleted' || field === 'deletedAt')) {
    return 'Deletion fields are managed by the server.';
  }

  const unsupportedField = fields.find((field) => !allowedFields.includes(field));
  if (unsupportedField) return `Unsupported task field: ${unsupportedField}.`;

  const missingField = requiredFields.find((field) => !Object.hasOwn(body, field));
  if (missingField) return `${missingField} is required.`;

  if (Object.hasOwn(body, 'title') && (typeof body.title !== 'string' || body.title.trim().length === 0)) {
    return 'Title must be a non-empty string.';
  }

  if (Object.hasOwn(body, 'description') && typeof body.description !== 'string') {
    return 'Description must be a string.';
  }

  if (
    Object.hasOwn(body, 'dueDate') &&
    body.dueDate !== null &&
    !isValidDateString(body.dueDate)
  ) {
    return 'Due date must be a valid date string or null.';
  }

  for (const [field, values] of Object.entries(taskEnums)) {
    if (Object.hasOwn(body, field) && !values.includes(body[field])) {
      return `${field} must be one of: ${values.join(', ')}.`;
    }
  }

  return null;
}

function invalidTaskBody(message) {
  throw new HttpError(400, message, 'VALIDATION_ERROR');
}

function pickTaskFields(body) {
  const source = body && typeof body === 'object' && !Array.isArray(body) ? body : {};

  return Object.fromEntries(
    taskFields
      .filter((field) => Object.hasOwn(source, field))
      .map((field) => [field, source[field]]),
  );
}

function taskNotFound() {
  throw new HttpError(404, 'Task not found.', 'TASK_NOT_FOUND');
}

function assertValidTaskId(id) {
  if (typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)) return;

  throw new HttpError(400, 'Task ID must be a valid MongoDB ObjectId.', 'INVALID_TASK_ID');
}

function queryString(query, key) {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new HttpError(400, `${key} must be a single string value.`, 'VALIDATION_ERROR');
  }
  return value.trim() || undefined;
}

function queryDate(value, key, endOfDay = false) {
  if (!isValidDateString(value)) {
    throw new HttpError(400, `${key} must be a valid date.`, 'VALIDATION_ERROR');
  }
  const date = new Date(value);
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) date.setUTCHours(23, 59, 59, 999);
  return date;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildTaskQuery(query) {
  const filter = { ...activeTaskFilter };
  const search = queryString(query, 'search');
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

  for (const [field, values] of Object.entries(taskEnums)) {
    const value = queryString(query, field);
    if (value === undefined) continue;
    if (!values.includes(value)) {
      throw new HttpError(400, `${field} must be one of: ${values.join(', ')}.`, 'VALIDATION_ERROR');
    }
    filter[field] = value;
  }

  for (const [field, prefix] of [['createdAt', 'created'], ['dueDate', 'due']]) {
    const from = queryString(query, `${prefix}From`);
    const to = queryString(query, `${prefix}To`);
    if (from === undefined && to === undefined) continue;

    const range = {};
    if (from) range.$gte = queryDate(from, `${prefix}From`);
    if (to) range.$lte = queryDate(to, `${prefix}To`, true);
    if (range.$gte && range.$lte && range.$gte > range.$lte) {
      throw new HttpError(400, `${prefix}From must not be after ${prefix}To.`, 'VALIDATION_ERROR');
    }
    filter[field] = range;
  }

  const sortBy = queryString(query, 'sortBy') || 'createdAt';
  const sortOrder = queryString(query, 'sortOrder') || 'desc';
  if (!['createdAt', 'dueDate', 'priority'].includes(sortBy)) {
    throw new HttpError(400, 'sortBy must be createdAt, dueDate, or priority.', 'VALIDATION_ERROR');
  }
  if (!['asc', 'desc'].includes(sortOrder)) {
    throw new HttpError(400, 'sortOrder must be asc or desc.', 'VALIDATION_ERROR');
  }

  return { filter, sortBy, sortDirection: sortOrder === 'asc' ? 1 : -1 };
}

export async function getTasks(request, response) {
  const { filter, sortBy, sortDirection } = buildTaskQuery(request.query);
  const tasks = sortBy === 'priority'
    ? await Task.aggregate([
        { $match: filter },
        {
          $addFields: {
            _priorityOrder: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'high'] }, then: 3 },
                  { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { _priorityOrder: sortDirection, createdAt: -1 } },
        { $project: { _priorityOrder: 0 } },
      ])
    : await Task.find(filter).sort({ [sortBy]: sortDirection, createdAt: -1 });
  return response.json(successResponse(tasks));
}

export async function getTask(request, response) {
  assertValidTaskId(request.params.id);

  const task = await Task.findOne({ _id: request.params.id, ...activeTaskFilter });
  if (!task) taskNotFound();

  return response.json(successResponse(task));
}

export async function createTask(request, response) {
  const validationError = validateTaskBody(request.body, { requiredFields: ['title'] });
  if (validationError) invalidTaskBody(validationError);

  const task = await Task.create(pickTaskFields(request.body));
  return response.status(201).json(successResponse(task));
}

export async function updateTask(request, response) {
  const validationError = validateTaskBody(request.body);
  if (validationError) invalidTaskBody(validationError);
  assertValidTaskId(request.params.id);

  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, ...activeTaskFilter },
    { $set: pickTaskFields(request.body) },
    { new: true, runValidators: true },
  );
  if (!task) taskNotFound();

  return response.json(successResponse(task));
}

export async function updateTaskStatus(request, response) {
  const validationError = validateTaskBody(request.body, {
    allowedFields: ['status'],
    requiredFields: ['status'],
  });
  if (validationError) invalidTaskBody(validationError);
  assertValidTaskId(request.params.id);

  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, ...activeTaskFilter },
    { $set: { status: request.body?.status } },
    { new: true, runValidators: true },
  );
  if (!task) taskNotFound();

  return response.json(successResponse(task));
}

export async function softDeleteTask(request, response) {
  assertValidTaskId(request.params.id);

  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, ...activeTaskFilter },
    { $set: { isDeleted: true, deletedAt: new Date() } },
    { new: true, runValidators: true },
  );
  if (!task) taskNotFound();

  return response.json(successResponse(task));
}

export async function getTrash(_request, response) {
  const tasks = await Task.find({ isDeleted: true }).sort({ deletedAt: -1 });
  return response.json(successResponse(tasks));
}

export async function restoreTask(request, response) {
  assertValidTaskId(request.params.id);

  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, isDeleted: true },
    { $set: { isDeleted: false, deletedAt: null } },
    { new: true, runValidators: true },
  );
  if (!task) taskNotFound();

  return response.json(successResponse(task));
}

export async function permanentlyDeleteTask(request, response) {
  assertValidTaskId(request.params.id);

  const task = await Task.findOneAndDelete({ _id: request.params.id, isDeleted: true });
  if (!task) taskNotFound();

  return response.json(successResponse(task));
}

export async function emptyTrash(_request, response) {
  const result = await Task.deleteMany({ isDeleted: true });
  return response.json(successResponse({ deletedCount: result.deletedCount }));
}
