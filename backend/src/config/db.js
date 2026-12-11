import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the provided connection string.
 */
export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }
  await mongoose.connect(mongoUri);
  return mongoose.connection;
}
