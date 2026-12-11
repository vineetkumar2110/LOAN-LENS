import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';

try {
  await connectDb();
  createApp().listen(env.port, () => console.log(`LoanLens API running on http://localhost:${env.port}`));
} catch (err) {
  console.error('Could not start the server:', err.message);
  process.exit(1);
}
