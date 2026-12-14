export interface User {
  id: string;
  email: string;
  fullName?: string;
  createdAt?: string;
}

export interface AuthSession {
  user: User | null;
  accessToken: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials extends LoginCredentials {
  fullName?: string;
}
