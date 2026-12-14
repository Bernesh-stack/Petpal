import type { AuthSession, LoginCredentials, SignUpCredentials } from '@/types/auth';

/**
 * Authentication service boundary.
 * Connect these methods to your backend client when implementing auth.
 */
export const authService = {
  async login(_credentials: LoginCredentials): Promise<AuthSession> {
    throw new Error('authService.login is not implemented yet.');
  },

  async signUp(_credentials: SignUpCredentials): Promise<AuthSession> {
    throw new Error('authService.signUp is not implemented yet.');
  },

  async logout(): Promise<void> {
    throw new Error('authService.logout is not implemented yet.');
  },
};
