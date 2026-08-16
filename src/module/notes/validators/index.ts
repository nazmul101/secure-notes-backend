import { ValidationError } from '../../../errors';
import { CreateNoteInput, UpdateNoteInput } from '../interfaces';

export function validateCreateNote(body: unknown): CreateNoteInput {
  const { title, content } = (body as Record<string, unknown>) || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new ValidationError('title is required');
  }
  if (!content || typeof content !== 'string' || !content.trim()) {
    throw new ValidationError('content is required');
  }

  return { title: title.trim(), content };
}

export function validateUpdateNote(body: unknown): UpdateNoteInput {
  const { title, content } = (body as Record<string, unknown>) || {};

  if (title === undefined && content === undefined) {
    throw new ValidationError('at least one of title or content is required');
  }
  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    throw new ValidationError('title must be a non-empty string');
  }
  if (content !== undefined && (typeof content !== 'string' || !content.trim())) {
    throw new ValidationError('content must be a non-empty string');
  }

  const update: UpdateNoteInput = {};
  if (title !== undefined) update.title = (title as string).trim();
  if (content !== undefined) update.content = content as string;
  return update;
}
