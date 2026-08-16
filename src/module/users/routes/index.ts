import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../../middleware';
import { parsePagination } from '../../../utils';
import { validateRegister, validateLogin } from '../validators';
import { registerUser, loginUser, getMe, getPostsForUser } from '../services';

const router = Router();

router.post('/auth/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = validateRegister(req.body);
    const user = await registerUser(input);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = validateLogin(req.body);
    const result = await loginUser(input);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/users/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await getMe(req.user!.id);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
});

router.get('/users/:id/posts', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const result = await getPostsForUser(req.params.id, pagination);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
