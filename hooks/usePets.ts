import { useState } from 'react';

import type { Pet } from '@/types/pet';

export interface UsePetsResult {
  pets: Pet[];
  isLoading: boolean;
}

/**
 * Hook for accessing and managing the user's pets list.
 */
export function usePets(): UsePetsResult {
  const [pets] = useState<Pet[]>([]);
  const [isLoading] = useState(false);

  return {
    pets,
    isLoading,
  };
}
