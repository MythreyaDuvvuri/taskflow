import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import Task from '../src/models/Task.js';
import { getDashboardAnalytics } from '../src/controllers/dashboardController.js';

const originalMethods = new Map();

function stubTaskMethod(name, implementation) {
  if (!originalMethods.has(name)) originalMethods.set(name, Task[name]);
  Task[name] = implementation;
}

function responseDouble() {
  const response = {
    body: undefined,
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

describe('dashboard analytics edge cases', () => {
  it('returns zeroed analytics and no recent tasks when the active dataset is empty', async () => {
    const countFilters = [];
    let aggregatePipeline;
    let recentSort;
    let recentLimit;
    let recentLean;

    stubTaskMethod('countDocuments', async (filter) => {
      countFilters.push(filter);
      return 0;
    });
    stubTaskMethod('aggregate', async (pipeline) => {
      aggregatePipeline = pipeline;
      return [];
    });
    stubTaskMethod('find', (filter) => {
      assert.deepEqual(filter, { isDeleted: { $ne: true } });
      return {
        sort(order) {
          recentSort = order;
          return this;
        },
        limit(value) {
          recentLimit = value;
          return this;
        },
        async lean() {
          recentLean = true;
          return [];
        },
      };
    });

    const response = responseDouble();
    await getDashboardAnalytics({}, response);

    assert.equal(countFilters.length, 4);
    assert.deepEqual(countFilters[0], { isDeleted: { $ne: true } });
    assert.deepEqual(countFilters[1], { isDeleted: { $ne: true }, status: 'completed' });
    assert.deepEqual(countFilters[2], { isDeleted: { $ne: true }, status: 'pending' });
    assert.deepEqual(countFilters[3].isDeleted, { $ne: true });
    assert.equal(countFilters[3].status, 'pending');
    assert.ok(countFilters[3].dueDate.$lt instanceof Date);
    assert.deepEqual(aggregatePipeline, [
      { $match: { isDeleted: { $ne: true } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);
    assert.deepEqual(recentSort, { createdAt: -1 });
    assert.equal(recentLimit, 5);
    assert.equal(recentLean, true);
    assert.deepEqual(response.body, {
      success: true,
      data: {
        total: 0,
        completed: 0,
        pending: 0,
        overdue: 0,
        byPriority: { low: 0, medium: 0, high: 0 },
        recentTasks: [],
      },
    });
  });

  it('keeps unknown priority buckets out of the analytics response', async () => {
    const recentTasks = [{ title: 'Recent', priority: 'high' }];
    stubTaskMethod('countDocuments', async () => 2);
    stubTaskMethod('aggregate', async () => [
      { _id: 'low', count: 1 },
      { _id: 'high', count: 1 },
      { _id: 'archived', count: 99 },
    ]);
    stubTaskMethod('find', () => ({
      sort() {
        return this;
      },
      limit() {
        return this;
      },
      async lean() {
        return recentTasks;
      },
    }));

    const response = responseDouble();
    await getDashboardAnalytics({}, response);

    assert.deepEqual(response.body.data.byPriority, { low: 1, medium: 0, high: 1 });
    assert.deepEqual(response.body.data.recentTasks, recentTasks);
  });
});
