import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/roundtable';
  try {
    await mongoose.connect(uri);
    console.log('[Database] MongoDB connected successfully.');
  } catch (err) {
    console.error('[Database] MongoDB connection failure:', err);
    process.exit(1);
  }
};
