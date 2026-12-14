import { useState } from 'react';

import type { User } from '@/types/auth';

export interface UseAuthResult {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * Hook for accessing authentication state across screens.
 */
export function useAuth(): UseAuthResult {
  const [user] = useState<User | null>(null);
  const [isLoading] = useState(false);

  return {
    user,
    isLoading,
    isAuthenticated: user !== null,
  };
}
