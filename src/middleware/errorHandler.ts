import { Request, Response, NextFunction } from 'express';
import logger from '../logger';
import { AppError } from '../errors';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  logger.error(err);
  res.status(500).json({ error: 'Internal server error' });
}

export default errorHandler;
