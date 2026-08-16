import { ValidationError } from '../../../errors';
import { AdminCreateUserInput, AdminUpdateUserInput } from '../interfaces';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['user', 'admin'] as const;

export function validateCreateUser(body: unknown): AdminCreateUserInput {
  const { name, email, password, role, interests } = (body as Record<string, unknown>) || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new ValidationError('name is required');
  }
  if (!email || typeof email !== 'string' || !EMAIL_RE.test(email)) {
    throw new ValidationError('a valid email is required');
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    throw new ValidationError('password must be at least 8 characters');
  }
  if (role !== undefined && !ROLES.includes(role as 'user' | 'admin')) {
    throw new ValidationError(`role must be one of: ${ROLES.join(', ')}`);
  }
  if (interests !== undefined && (!Array.isArray(interests) || !interests.every((i) => typeof i === 'string'))) {
    throw new ValidationError('interests must be an array of strings');
  }

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: (role as 'user' | 'admin') || 'user',
    interests: (interests as string[]) || [],
  };
}

export function validateUpdateUser(body: unknown): AdminUpdateUserInput {
  const { name, role, interests } = (body as Record<string, unknown>) || {};

  if (name === undefined && role === undefined && interests === undefined) {
    throw new ValidationError('at least one of name, role, interests is required');
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    throw new ValidationError('name must be a non-empty string');
  }
  if (role !== undefined && !ROLES.includes(role as 'user' | 'admin')) {
    throw new ValidationError(`role must be one of: ${ROLES.join(', ')}`);
  }
  if (interests !== undefined && (!Array.isArray(interests) || !interests.every((i) => typeof i === 'string'))) {
    throw new ValidationError('interests must be an array of strings');
  }

  const update: AdminUpdateUserInput = {};
  if (name !== undefined) update.name = (name as string).trim();
  if (role !== undefined) update.role = role as 'user' | 'admin';
  if (interests !== undefined) update.interests = interests as string[];
  return update;
}
