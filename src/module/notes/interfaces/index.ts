export interface CreateNoteInput {
  title: string;
  content: string;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
}

export interface PublicNote {
  id: string;
  title: string;
  content: string;
  ownerId: string;
}
