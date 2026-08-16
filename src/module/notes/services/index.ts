import mongoose from 'mongoose';
import { NotFoundError, ForbiddenError, ValidationError } from '../../../errors';
import Note, { INote } from '../model';
import { buildMeta } from '../../../utils';
import { PaginationQuery, PaginationMeta } from '../../../interfaces/pagination';
import { CreateNoteInput, UpdateNoteInput, PublicNote } from '../interfaces';

function toPublicNote(noteDoc: INote): PublicNote {
  return {
    id: String(noteDoc._id),
    title: noteDoc.title,
    content: noteDoc.content,
    ownerId: String(noteDoc.ownerId),
  };
}

export async function createNote(ownerId: string, input: CreateNoteInput): Promise<PublicNote> {
  const note = await Note.create({ ...input, ownerId });
  return toPublicNote(note);
}

export async function listNotes(
  ownerId: string,
  { page, limit, skip }: PaginationQuery
): Promise<{ notes: PublicNote[]; meta: PaginationMeta }> {
  const [items, total] = await Promise.all([
    Note.find({ ownerId }).sort({ _id: -1 }).skip(skip).limit(limit),
    Note.countDocuments({ ownerId }),
  ]);

  return {
    notes: items.map(toPublicNote),
    meta: buildMeta({ page, limit, total }),
  };
}

async function getOwnedNote(ownerId: string, noteId: string): Promise<INote> {
  if (!mongoose.isValidObjectId(noteId)) {
    throw new ValidationError('Invalid note id');
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw new NotFoundError('Note not found');
  }
  if (String(note.ownerId) !== String(ownerId)) {
    throw new ForbiddenError('You do not have access to this note');
  }
  return note;
}

export async function getNote(ownerId: string, noteId: string): Promise<PublicNote> {
  const note = await getOwnedNote(ownerId, noteId);
  return toPublicNote(note);
}

export async function updateNote(ownerId: string, noteId: string, updates: UpdateNoteInput): Promise<PublicNote> {
  const note = await getOwnedNote(ownerId, noteId);
  Object.assign(note, updates);
  await note.save();
  return toPublicNote(note);
}

export async function deleteNote(ownerId: string, noteId: string): Promise<void> {
  const note = await getOwnedNote(ownerId, noteId);
  await note.deleteOne();
}
