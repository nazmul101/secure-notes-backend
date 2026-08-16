import { ValidationError } from '../errors';
import { PaginationQuery, PaginationMeta } from '../interfaces/pagination';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

export function parsePagination(query: Record<string, unknown>): PaginationQuery {
  const rawPage = query.page !== undefined ? Number(query.page) : DEFAULT_PAGE;
  const rawLimit = query.limit !== undefined ? Number(query.limit) : DEFAULT_LIMIT;

  if (!Number.isInteger(rawPage) || rawPage < 1) {
    throw new ValidationError('page must be a positive integer');
  }
  if (!Number.isInteger(rawLimit) || rawLimit < 1) {
    throw new ValidationError('limit must be a positive integer');
  }

  const page = rawPage;
  const limit = Math.min(rawLimit, MAX_LIMIT);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildMeta({
  page,
  limit,
  total,
}: {
  page: number;
  limit: number;
  total: number;
}): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export { MAX_LIMIT };
