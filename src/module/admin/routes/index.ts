import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, authorize } from '../../../middleware';
import { parsePagination } from '../../../utils';
import { validateCreateUser, validateUpdateUser } from '../validators';
import { validateUpdateNote } from '../../notes/validators';
import {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  listAllNotes,
  updateAnyNote,
  deleteAnyNote,
  getNotesForUser,
  usersByInterest,
} from '../services';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const result = await listUsers(pagination);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = validateCreateUser(req.body);
    const user = await createUser(input);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updates = validateUpdateUser(req.body);
    const user = await updateUser(req.params.id, updates);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteUser(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.get('/users/:id/notes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const result = await getNotesForUser(req.params.id, pagination);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/notes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;
    const result = await listAllNotes(pagination, q || undefined);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.patch('/notes/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updates = validateUpdateNote(req.body);
    const note = await updateAnyNote(req.params.id, updates);
    res.status(200).json({ note });
  } catch (err) {
    next(err);
  }
});

router.delete('/notes/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteAnyNote(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.get('/users/by-interest', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const result = await usersByInterest(pagination);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
