import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../../middleware';
import { parsePagination } from '../../../utils';
import { validateCreatePost } from '../validators';
import { createPost, listPosts } from '../services';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const result = await listPosts(pagination);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = validateCreatePost(req.body);
    const post = await createPost(req.user!.id, input);
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
});

export default router;
