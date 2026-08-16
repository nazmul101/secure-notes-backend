export interface AdminCreateUserInput {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  interests: string[];
}

export interface AdminUpdateUserInput {
  name?: string;
  role?: 'user' | 'admin';
  interests?: string[];
}

export interface InterestGroup {
  interest: string;
  count: number;
  users: Array<{ id: string; name: string; email: string }>;
}
