import express from 'express';
import { asyncHandler } from './middleware/asyncHandler.js';
import { errorMiddleware, notFoundMiddleware } from './middleware/errorMiddleware.js';
import taskRouter from './routes/taskRoutes.js';
import { getDashboardAnalytics } from './controllers/dashboardController.js';
import { successResponse } from './utils/apiResponse.js';

const app = express();

app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json(successResponse({ status: 'ok' }));
});

app.get('/api/dashboard/analytics', asyncHandler(getDashboardAnalytics));
app.use('/api/tasks', taskRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
