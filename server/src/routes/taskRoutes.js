import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  createTask,
  emptyTrash,
  getTask,
  getTasks,
  getTrash,
  permanentlyDeleteTask,
  restoreTask,
  softDeleteTask,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';

const taskRouter = Router();

taskRouter.get('/trash', asyncHandler(getTrash));
taskRouter.delete('/trash', asyncHandler(emptyTrash));

taskRouter.get('/', asyncHandler(getTasks));
taskRouter.post('/', asyncHandler(createTask));
taskRouter.get('/:id', asyncHandler(getTask));
taskRouter.put('/:id', asyncHandler(updateTask));
taskRouter.delete('/:id', asyncHandler(softDeleteTask));
taskRouter.patch('/:id/status', asyncHandler(updateTaskStatus));
taskRouter.patch('/:id/restore', asyncHandler(restoreTask));
taskRouter.delete('/:id/permanent', asyncHandler(permanentlyDeleteTask));

export default taskRouter;
