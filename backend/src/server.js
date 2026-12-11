import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDB(env.mongoUri);
    console.log('Connected to MongoDB');

    app.listen(env.port, () => {
      console.log(`Venuora API running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start Venuora server:', error.message);
    process.exit(1);
  }
}

startServer();
