import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../errors';

function authorize(...allowedRoles: Array<'user' | 'admin'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have access to this resource'));
    }
    return next();
  };
}

export default authorize;
