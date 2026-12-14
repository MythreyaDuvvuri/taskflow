import Task from '../models/Task.js';
import { successResponse } from '../utils/apiResponse.js';

const activeTaskFilter = { isDeleted: { $ne: true } };
const priorities = ['low', 'medium', 'high'];

export async function getDashboardAnalytics(_request, response) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [total, completed, pending, overdue, priorityCounts, recentTasks] = await Promise.all([
    Task.countDocuments(activeTaskFilter),
    Task.countDocuments({ ...activeTaskFilter, status: 'completed' }),
    Task.countDocuments({ ...activeTaskFilter, status: 'pending' }),
    Task.countDocuments({
      ...activeTaskFilter,
      status: 'pending',
      dueDate: { $lt: today },
    }),
    Task.aggregate([
      { $match: activeTaskFilter },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.find(activeTaskFilter).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const byPriority = Object.fromEntries(priorities.map((priority) => [priority, 0]));
  for (const item of priorityCounts) {
    if (Object.hasOwn(byPriority, item._id)) byPriority[item._id] = item.count;
  }

  return response.json(
    successResponse({ total, completed, pending, overdue, byPriority, recentTasks }),
  );
}
