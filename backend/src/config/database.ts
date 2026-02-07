import mongoose from 'mongoose';
import { logger } from '../utils/logger';

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/multicloud-platform';

export const connectDatabase = async (): Promise<void> => {
  try {
    // Skip MongoDB connection for demo
    console.log('Skipping MongoDB connection for demo mode');
    return;
    
    logger.info('Connected to MongoDB successfully');
    
    // Handle connection events
    mongoose.connection.on('error', (error) => {
      logger.error('MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  } catch (error) {
    logger.error('Error disconnecting from MongoDB:', error);
    throw error;
  }
};
