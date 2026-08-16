import Post, { IPost } from '../model';
import { buildMeta } from '../../../utils';
import { PaginationQuery, PaginationMeta } from '../../../interfaces/pagination';
import { CreatePostInput, PublicPost } from '../interfaces';

export function toPublicPost(postDoc: IPost): PublicPost {
  return {
    id: String(postDoc._id),
    title: postDoc.title,
    content: postDoc.content,
    authorId: String(postDoc.authorId),
  };
}

export async function createPost(authorId: string, input: CreatePostInput): Promise<PublicPost> {
  const post = await Post.create({ ...input, authorId });
  return toPublicPost(post);
}

export async function listPosts({
  page,
  limit,
  skip,
}: PaginationQuery): Promise<{ posts: PublicPost[]; meta: PaginationMeta }> {
  const [items, total] = await Promise.all([
    Post.find({}).sort({ _id: -1 }).skip(skip).limit(limit),
    Post.countDocuments({}),
  ]);

  return {
    posts: items.map(toPublicPost),
    meta: buildMeta({ page, limit, total }),
  };
}
