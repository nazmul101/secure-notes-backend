import app from './app';
import config from './config';
import connectDb from './db/connect';
import logger from './logger';

async function start(): Promise<void> {
  await connectDb();
  app.listen(config.port, '0.0.0.0', () => {
    logger.info(`Server listening on 0.0.0.0:${config.port}`);
  });
}

start().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
