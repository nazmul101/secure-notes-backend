export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  interests: string[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  interests: string[];
}
