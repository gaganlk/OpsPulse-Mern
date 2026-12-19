import mongoose from 'mongoose';

/**
 * Connect to MongoDB with retry-friendly options.
 */
export async function connectDB(mongoUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });
  return mongoose.connection;
}

/**
 * Close active MongoDB connection cleanly.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
