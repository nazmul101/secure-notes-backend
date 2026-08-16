import mongoose from 'mongoose';
import config from '../config';
import logger from '../logger';

async function connectDb(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(config.mongodbUri);
  logger.info('MongoDB connected');
}

export default connectDb;
