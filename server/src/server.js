import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = process.env.PORT || 5000;

try {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`TaskFlow API listening on port ${port}`);
  });
} catch (error) {
  console.error('Could not start TaskFlow API:', error.message);
  process.exitCode = 1;
}
