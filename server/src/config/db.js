import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI.
 * If connection fails and MONGODB_FALLBACK_MEMORY=true (for local dev without mongod),
 * starts an in-memory MongoDB instance automatically.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return { mode: 'existing', uri: process.env.MONGODB_URI };
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vybora';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[DB] Connected to MongoDB at ${uri}`);
    return { mode: 'external', uri };
  } catch (err) {
    const allowFallback = process.env.MONGODB_FALLBACK_MEMORY === 'true';
    if (!allowFallback) {
      console.error('[DB] MongoDB connection failed:', err.message);
      throw err;
    }

    console.warn('[DB] Local MongoDB unavailable, starting mongodb-memory-server for development...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[DB] Connected to in-memory MongoDB at ${memUri}`);
    return { mode: 'memory', uri: memUri };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
