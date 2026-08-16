export interface CreatePostInput {
  title: string;
  content: string;
}

export interface PublicPost {
  id: string;
  title: string;
  content: string;
  authorId: string;
}
