import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { ConflictError, NotFoundError, ValidationError } from '../../../errors';
import User from '../../users/model';
import { toPublicUser } from '../../users/services';
import { PublicUser } from '../../users/interfaces';
import Note from '../../notes/model';
import { PublicNote, UpdateNoteInput } from '../../notes/interfaces';
import { buildMeta } from '../../../utils';
import { PaginationQuery, PaginationMeta } from '../../../interfaces/pagination';
import { AdminCreateUserInput, AdminUpdateUserInput, InterestGroup } from '../interfaces';

const SALT_ROUNDS = 10;

export async function listUsers({
  page,
  limit,
  skip,
}: PaginationQuery): Promise<{ users: PublicUser[]; meta: PaginationMeta }> {
  const [items, total] = await Promise.all([
    User.find({}).sort({ _id: -1 }).skip(skip).limit(limit),
    User.countDocuments({}),
  ]);

  return {
    users: items.map(toPublicUser),
    meta: buildMeta({ page, limit, total }),
  };
}

export async function createUser(input: AdminCreateUserInput): Promise<PublicUser> {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
    interests: input.interests,
  });
  return toPublicUser(user);
}

export async function updateUser(userId: string, updates: AdminUpdateUserInput): Promise<PublicUser> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ValidationError('Invalid user id');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  Object.assign(user, updates);
  await user.save();
  return toPublicUser(user);
}

export async function deleteUser(userId: string): Promise<void> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ValidationError('Invalid user id');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }

  await user.deleteOne();
}

export async function listAllNotes(
  { page, limit, skip }: PaginationQuery,
  q?: string
): Promise<{ notes: PublicNote[]; meta: PaginationMeta }> {
  const filter = q ? { $text: { $search: q } } : {};
  const [items, total] = await Promise.all([
    Note.find(filter).sort({ _id: -1 }).skip(skip).limit(limit),
    Note.countDocuments(filter),
  ]);

  return {
    notes: items.map((n) => ({
      id: String(n._id),
      title: n.title,
      content: n.content,
      ownerId: String(n.ownerId),
    })),
    meta: buildMeta({ page, limit, total }),
  };
}

export async function updateAnyNote(noteId: string, updates: UpdateNoteInput): Promise<PublicNote> {
  if (!mongoose.isValidObjectId(noteId)) {
    throw new ValidationError('Invalid note id');
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  Object.assign(note, updates);
  await note.save();
  return { id: String(note._id), title: note.title, content: note.content, ownerId: String(note.ownerId) };
}

export async function deleteAnyNote(noteId: string): Promise<void> {
  if (!mongoose.isValidObjectId(noteId)) {
    throw new ValidationError('Invalid note id');
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  await note.deleteOne();
}

export async function getNotesForUser(
  userId: string,
  { page, limit, skip }: PaginationQuery
): Promise<{ notes: PublicNote[]; meta: PaginationMeta }> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ValidationError('Invalid user id');
  }

  const [items, total] = await Promise.all([
    Note.find({ ownerId: userId }).sort({ _id: -1 }).skip(skip).limit(limit),
    Note.countDocuments({ ownerId: userId }),
  ]);

  return {
    notes: items.map((n) => ({
      id: String(n._id),
      title: n.title,
      content: n.content,
      ownerId: String(n.ownerId),
    })),
    meta: buildMeta({ page, limit, total }),
  };
}

interface InterestFacetResult {
  data: Array<{ _id: string; count: number; users: Array<{ id: mongoose.Types.ObjectId; name: string; email: string }> }>;
  totalCount: Array<{ count: number }>;
}

export async function usersByInterest({
  page,
  limit,
  skip,
}: PaginationQuery): Promise<{ groups: InterestGroup[]; meta: PaginationMeta }> {
  const [result] = await User.aggregate<InterestFacetResult>([
    { $unwind: '$interests' },
    {
      $group: {
        _id: '$interests',
        count: { $sum: 1 },
        users: { $push: { id: '$_id', name: '$name', email: '$email' } },
      },
    },
    { $sort: { _id: 1 } },
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }],
        totalCount: [{ $count: 'count' }],
      },
    },
  ]);

  const facet = result || { data: [], totalCount: [] };
  const total = facet.totalCount[0] ? facet.totalCount[0].count : 0;

  return {
    groups: facet.data.map((g) => ({
      interest: g._id,
      count: g.count,
      users: g.users.map((u) => ({ id: String(u.id), name: u.name, email: u.email })),
    })),
    meta: buildMeta({ page, limit, total }),
  };
}
