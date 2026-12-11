import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

let mongoServer;

/**
 * Start an isolated in-memory MongoDB replica set and connect Mongoose.
 * A replica set is used so MongoDB ACID transactions work in tests just like Atlas.
 */
export async function setupTestDB() {
  mongoServer = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}

/**
 * Remove all documents from all collections between tests so each test starts clean.
 */
export async function clearTestDB() {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

/**
 * Close Mongoose connection and stop the in-memory MongoDB instance.
 */
export async function teardownTestDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}
