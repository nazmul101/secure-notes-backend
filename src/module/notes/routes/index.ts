import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../../middleware';
import { parsePagination } from '../../../utils';
import { validateCreateNote, validateUpdateNote } from '../validators';
import { createNote, listNotes, getNote, updateNote, deleteNote } from '../services';

const router = Router();

router.use(authenticate);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pagination = parsePagination(req.query);
    const result = await listNotes(req.user!.id, pagination);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = validateCreateNote(req.body);
    const note = await createNote(req.user!.id, input);
    res.status(201).json({ note });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const note = await getNote(req.user!.id, req.params.id);
    res.status(200).json({ note });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updates = validateUpdateNote(req.body);
    const note = await updateNote(req.user!.id, req.params.id, updates);
    res.status(200).json({ note });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteNote(req.user!.id, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
