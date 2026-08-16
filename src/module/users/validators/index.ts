import { ValidationError } from '../../../errors';
import { RegisterInput, LoginInput } from '../interfaces';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body: unknown): RegisterInput {
  const { name, email, password, interests } = (body as Record<string, unknown>) || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new ValidationError('name is required');
  }
  if (!email || typeof email !== 'string' || !EMAIL_RE.test(email)) {
    throw new ValidationError('a valid email is required');
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    throw new ValidationError('password must be at least 8 characters');
  }
  if (interests !== undefined) {
    if (!Array.isArray(interests) || !interests.every((i) => typeof i === 'string')) {
      throw new ValidationError('interests must be an array of strings');
    }
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    interests: (interests as string[]) || [],
  };
}

export function validateLogin(body: unknown): LoginInput {
  const { email, password } = (body as Record<string, unknown>) || {};

  if (!email || typeof email !== 'string') {
    throw new ValidationError('email is required');
  }
  if (!password || typeof password !== 'string') {
    throw new ValidationError('password is required');
  }

  return { email: email.trim().toLowerCase(), password };
}
