import { ValidationError } from '../../../errors';
import { CreatePostInput } from '../interfaces';

export function validateCreatePost(body: unknown): CreatePostInput {
  const { title, content } = (body as Record<string, unknown>) || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new ValidationError('title is required');
  }
  if (!content || typeof content !== 'string' || !content.trim()) {
    throw new ValidationError('content is required');
  }

  return { title: title.trim(), content };
}
