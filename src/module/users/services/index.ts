import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import config from '../../../config';
import { ConflictError, UnauthorizedError, NotFoundError, ValidationError } from '../../../errors';
import User, { IUser } from '../model';
import Post from '../../posts/model';
import { buildMeta } from '../../../utils';
import { PaginationQuery, PaginationMeta } from '../../../interfaces/pagination';
import { RegisterInput, LoginInput, PublicUser } from '../interfaces';

const SALT_ROUNDS = 10;

export function toPublicUser(userDoc: IUser): PublicUser {
  return {
    id: String(userDoc._id),
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    interests: userDoc.interests,
  };
}

export async function registerUser({ name, email, password, interests }: RegisterInput): Promise<PublicUser> {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, interests });
  return toPublicUser(user);
}

export async function loginUser({ email, password }: LoginInput): Promise<{ token: string; user: PublicUser }> {
  const user = await User.findOne({ email });
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = jwt.sign({ sub: String(user._id), role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });

  return { token, user: toPublicUser(user) };
}

export async function getMe(userId: string): Promise<PublicUser> {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return toPublicUser(user);
}

interface UserPostsResult {
  user: { id: string; name: string; email: string };
  posts: Array<{ id: string; title: string; content: string; authorId: string }>;
  meta: PaginationMeta;
}

interface UserPostsAggregateResult {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  postsResult: Array<{
    data: Array<{ _id: mongoose.Types.ObjectId; title: string; content: string; authorId: mongoose.Types.ObjectId }>;
    totalCount: Array<{ count: number }>;
  }>;
}

export async function getPostsForUser(userId: string, { page, limit, skip }: PaginationQuery): Promise<UserPostsResult> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ValidationError('Invalid user id');
  }

  const [result] = await User.aggregate<UserPostsAggregateResult>([
    { $match: { _id: new mongoose.Types.ObjectId(userId) } },
    {
      $lookup: {
        from: Post.collection.name,
        let: { uid: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$authorId', '$$uid'] } } },
          { $sort: { _id: -1 } },
          {
            $facet: {
              data: [{ $skip: skip }, { $limit: limit }],
              totalCount: [{ $count: 'count' }],
            },
          },
        ],
        as: 'postsResult',
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        postsResult: 1,
      },
    },
  ]);

  if (!result) {
    throw new NotFoundError('User not found');
  }

  const facet = result.postsResult[0] || { data: [], totalCount: [] };
  const total = facet.totalCount[0] ? facet.totalCount[0].count : 0;

  return {
    user: { id: String(result._id), name: result.name, email: result.email },
    posts: facet.data.map((p) => ({
      id: String(p._id),
      title: p.title,
      content: p.content,
      authorId: String(p.authorId),
    })),
    meta: buildMeta({ page, limit, total }),
  };
}
