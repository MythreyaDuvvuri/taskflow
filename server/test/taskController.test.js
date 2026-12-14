import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import Task from '../src/models/Task.js';
import {
  createTask,
  getTask,
  getTasks,
  getTrash,
  permanentlyDeleteTask,
  restoreTask,
  softDeleteTask,
  updateTask,
  updateTaskStatus,
} from '../src/controllers/taskController.js';

const originalMethods = new Map();

function stubTaskMethod(name, implementation) {
  if (!originalMethods.has(name)) originalMethods.set(name, Task[name]);
  Task[name] = implementation;
}

function responseDouble() {
  const response = {
    statusCode: 200,
    body: undefined,
    status(code) {
      response.statusCode = code;
      return response;
    },
    json(body) {
      response.body = body;
      return response;
    },
  };
  return response;
}

afterEach(() => {
  for (const [name, implementation] of originalMethods) Task[name] = implementation;
  originalMethods.clear();
});

describe('task controller API behavior', () => {
  it('creates a task with supported fields', async () => {
    let receivedTask;
    const createdTask = { _id: 'task-1', title: 'Write tests' };
    stubTaskMethod('create', async (task) => {
      receivedTask = task;
      return createdTask;
    });

    const response = responseDouble();
    await createTask(
      {
        body: {
          title: 'Write tests',
          description: 'Cover the API',
        },
      },
      response,
    );

    assert.deepEqual(receivedTask, {
      title: 'Write tests',
      description: 'Cover the API',
    });
    assert.equal(response.statusCode, 201);
    assert.deepEqual(response.body, { success: true, data: createdTask });
  });

  it('rejects invalid task data before calling the model', async () => {
    let createCalled = false;
    stubTaskMethod('create', async () => {
      createCalled = true;
    });

    await assert.rejects(
      () => createTask({ body: { title: '' } }, responseDouble()),
      (error) => error.statusCode === 400 && error.code === 'VALIDATION_ERROR',
    );
    assert.equal(createCalled, false);
  });

  it('rejects invalid ids and query values before accessing resources', async () => {
    let findCalled = false;
    stubTaskMethod('find', () => {
      findCalled = true;
      return { sort: () => Promise.resolve([]) };
    });

    await assert.rejects(
      () => getTask({ params: { id: 'not-an-object-id' } }, responseDouble()),
      (error) => error.statusCode === 400 && error.code === 'INVALID_TASK_ID',
    );
    await assert.rejects(
      () => getTasks({ query: { status: 'in-progress' } }, responseDouble()),
      (error) => error.statusCode === 400 && error.code === 'VALIDATION_ERROR',
    );
    await assert.rejects(
      () => getTasks({ query: { dueFrom: '2026-02-31' } }, responseDouble()),
      (error) => error.statusCode === 400 && error.code === 'VALIDATION_ERROR',
    );
    await assert.rejects(
      () => getTasks({ query: { sortOrder: 'sideways' } }, responseDouble()),
      (error) => error.statusCode === 400 && error.code === 'VALIDATION_ERROR',
    );

    assert.equal(findCalled, false);
  });

  it('returns not found when requested resources do not exist', async () => {
    const missingTaskId = '507f1f77bcf86cd799439011';
    stubTaskMethod('findOne', async () => null);
    stubTaskMethod('findOneAndUpdate', async () => null);
    stubTaskMethod('findOneAndDelete', async () => null);

    const requests = [
      () => getTask({ params: { id: missingTaskId } }, responseDouble()),
      () => updateTask({ params: { id: missingTaskId }, body: { title: 'Missing' } }, responseDouble()),
      () => updateTaskStatus(
        { params: { id: missingTaskId }, body: { status: 'completed' } },
        responseDouble(),
      ),
      () => softDeleteTask({ params: { id: missingTaskId } }, responseDouble()),
      () => restoreTask({ params: { id: missingTaskId } }, responseDouble()),
      () => permanentlyDeleteTask({ params: { id: missingTaskId } }, responseDouble()),
    ];

    for (const request of requests) {
      await assert.rejects(
        request,
        (error) => error.statusCode === 404 && error.code === 'TASK_NOT_FOUND',
      );
    }
  });

  it('gets an active task by id', async () => {
    let filter;
    const task = { _id: '507f1f77bcf86cd799439011', title: 'Read task' };
    stubTaskMethod('findOne', async (receivedFilter) => {
      filter = receivedFilter;
      return task;
    });

    const response = responseDouble();
    await getTask({ params: { id: task._id } }, response);

    assert.deepEqual(filter, { _id: task._id, isDeleted: { $ne: true } });
    assert.deepEqual(response.body, { success: true, data: task });
  });

  it('updates editable fields on an active task', async () => {
    let filter;
    let update;
    const task = { _id: '507f1f77bcf86cd799439011', title: 'Updated task' };
    stubTaskMethod('findOneAndUpdate', async (receivedFilter, receivedUpdate) => {
      filter = receivedFilter;
      update = receivedUpdate;
      return task;
    });

    const response = responseDouble();
    await updateTask(
      { params: { id: task._id }, body: { title: 'Updated task', priority: 'high' } },
      response,
    );

    assert.deepEqual(filter, { _id: task._id, isDeleted: { $ne: true } });
    assert.deepEqual(update, { $set: { title: 'Updated task', priority: 'high' } });
    assert.deepEqual(response.body, { success: true, data: task });
  });

  it('supports pending-to-completed and completed-to-pending transitions', async () => {
    const calls = [];
    stubTaskMethod('findOneAndUpdate', async (filter, update) => {
      calls.push({ filter, update });
      return { _id: filter._id, status: update.$set.status };
    });

    const firstResponse = responseDouble();
    await updateTaskStatus(
      { params: { id: '507f1f77bcf86cd799439011' }, body: { status: 'completed' } },
      firstResponse,
    );
    const secondResponse = responseDouble();
    await updateTaskStatus(
      { params: { id: '507f1f77bcf86cd799439011' }, body: { status: 'pending' } },
      secondResponse,
    );

    assert.deepEqual(calls, [
      {
        filter: { _id: '507f1f77bcf86cd799439011', isDeleted: { $ne: true } },
        update: { $set: { status: 'completed' } },
      },
      {
        filter: { _id: '507f1f77bcf86cd799439011', isDeleted: { $ne: true } },
        update: { $set: { status: 'pending' } },
      },
    ]);
    assert.equal(firstResponse.body.data.status, 'completed');
    assert.equal(secondResponse.body.data.status, 'pending');
  });

  it('soft-deletes only an active task', async () => {
    let filter;
    let update;
    const task = { _id: '507f1f77bcf86cd799439011', isDeleted: true };
    stubTaskMethod('findOneAndUpdate', async (receivedFilter, receivedUpdate) => {
      filter = receivedFilter;
      update = receivedUpdate;
      return task;
    });

    const response = responseDouble();
    await softDeleteTask({ params: { id: task._id } }, response);

    assert.deepEqual(filter, { _id: task._id, isDeleted: { $ne: true } });
    assert.equal(update.$set.isDeleted, true);
    assert.ok(update.$set.deletedAt instanceof Date);
    assert.deepEqual(response.body, { success: true, data: task });
  });

  it('permanently deletes only a task already in the trash', async () => {
    let filter;
    const task = { _id: '507f1f77bcf86cd799439011', isDeleted: true };
    stubTaskMethod('findOneAndDelete', async (receivedFilter) => {
      filter = receivedFilter;
      return task;
    });

    const response = responseDouble();
    await permanentlyDeleteTask({ params: { id: task._id } }, response);

    assert.deepEqual(filter, { _id: task._id, isDeleted: true });
    assert.deepEqual(response.body, { success: true, data: task });
  });

  it('queries active tasks with combined search, filters, dates, and sort order', async () => {
    let filter;
    let sort;
    const tasks = [{ title: 'Ship release', isDeleted: false }];
    const query = {
      sort(order) {
        sort = order;
        return Promise.resolve(tasks);
      },
    };
    stubTaskMethod('find', (receivedFilter) => {
      filter = receivedFilter;
      return query;
    });

    const response = responseDouble();
    await getTasks(
      {
        query: {
          search: 'ship',
          status: 'pending',
          category: 'Work',
          priority: 'high',
          dueFrom: '2026-01-01',
          dueTo: '2026-01-31',
          sortBy: 'dueDate',
          sortOrder: 'asc',
        },
      },
      response,
    );

    assert.deepEqual(filter.isDeleted, { $ne: true });
    assert.deepEqual(filter.title, { $regex: 'ship', $options: 'i' });
    assert.equal(filter.status, 'pending');
    assert.equal(filter.category, 'Work');
    assert.equal(filter.priority, 'high');
    assert.equal(filter.dueDate.$gte.toISOString(), '2026-01-01T00:00:00.000Z');
    assert.equal(filter.dueDate.$lte.toISOString(), '2026-01-31T23:59:59.999Z');
    assert.deepEqual(sort, { dueDate: 1, createdAt: -1 });
    assert.deepEqual(response.body, { success: true, data: tasks });
  });

  it('uses createdAt descending as the default sort', async () => {
    let filter;
    let sort;
    const tasks = [{ title: 'Newest task', isDeleted: false }];
    stubTaskMethod('find', (receivedFilter) => {
      filter = receivedFilter;
      return {
        sort(order) {
          sort = order;
          return Promise.resolve(tasks);
        },
      };
    });

    const response = responseDouble();
    await getTasks({ query: {} }, response);

    assert.deepEqual(filter, { isDeleted: { $ne: true } });
    assert.deepEqual(sort, { createdAt: -1 });
    assert.deepEqual(response.body, { success: true, data: tasks });
  });

  it('sorts priority through the priority ranking aggregation in both directions', async () => {
    const pipelines = [];
    const tasks = [{ title: 'Priority task', priority: 'high' }];
    stubTaskMethod('aggregate', async (pipeline) => {
      pipelines.push(pipeline);
      return tasks;
    });

    const ascendingResponse = responseDouble();
    await getTasks({ query: { sortBy: 'priority', sortOrder: 'asc' } }, ascendingResponse);
    const descendingResponse = responseDouble();
    await getTasks({ query: { sortBy: 'priority', sortOrder: 'desc' } }, descendingResponse);

    assert.deepEqual(pipelines[0][0], { $match: { isDeleted: { $ne: true } } });
    assert.equal(pipelines[0][2].$sort._priorityOrder, 1);
    assert.deepEqual(pipelines[1][0], { $match: { isDeleted: { $ne: true } } });
    assert.equal(pipelines[1][2].$sort._priorityOrder, -1);
    assert.deepEqual(ascendingResponse.body, { success: true, data: tasks });
    assert.deepEqual(descendingResponse.body, { success: true, data: tasks });
  });

  it('retrieves only deleted tasks for the trash view', async () => {
    let filter;
    let sort;
    const tasks = [{ title: 'Deleted task', isDeleted: true }];
    const query = {
      sort(order) {
        sort = order;
        return Promise.resolve(tasks);
      },
    };
    stubTaskMethod('find', (receivedFilter) => {
      filter = receivedFilter;
      return query;
    });

    const response = responseDouble();
    await getTrash({}, response);

    assert.deepEqual(filter, { isDeleted: true });
    assert.deepEqual(sort, { deletedAt: -1 });
    assert.deepEqual(response.body, { success: true, data: tasks });
  });

  it('restores a deleted task through the deleted-only update filter', async () => {
    let filter;
    let update;
    const restoredTask = { _id: '507f1f77bcf86cd799439011', isDeleted: false };
    stubTaskMethod('findOneAndUpdate', async (receivedFilter, receivedUpdate) => {
      filter = receivedFilter;
      update = receivedUpdate;
      return restoredTask;
    });

    const response = responseDouble();
    await restoreTask({ params: { id: restoredTask._id } }, response);

    assert.deepEqual(filter, { _id: restoredTask._id, isDeleted: true });
    assert.deepEqual(update, { $set: { isDeleted: false, deletedAt: null } });
    assert.deepEqual(response.body, { success: true, data: restoredTask });
  });
});

describe('Task model rules', () => {
  it('defines defaults and allowed task values', () => {
    const schema = Task.schema;

    assert.equal(schema.path('status').defaultValue, 'pending');
    assert.equal(schema.path('priority').defaultValue, 'medium');
    assert.equal(schema.path('category').defaultValue, 'General');
    assert.equal(schema.path('isDeleted').defaultValue, false);
    assert.equal(schema.path('deletedAt').defaultValue, null);
    assert.deepEqual(schema.path('status').enumValues, ['pending', 'completed']);
    assert.deepEqual(schema.path('priority').enumValues, ['low', 'medium', 'high']);
    assert.deepEqual(schema.path('category').enumValues, ['General', 'Work', 'Personal', 'Study']);
  });
});
