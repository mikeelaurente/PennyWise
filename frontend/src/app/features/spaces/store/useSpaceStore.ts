import { create } from 'zustand';
import type { Space } from '../types';

interface SpaceStore {
  spaces: Space[];
  currentSpace: Space | null;
  isLoading: boolean;
  error: string | null;
  
  // Space setters
  setSpaces: (spaces: Space[]) => void;
  setCurrentSpace: (space: Space | null) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Utility
  reset: () => void;
}

export const useSpaceStore = create<SpaceStore>((set) => ({
  spaces: [],
  currentSpace: null,
  isLoading: false,
  error: null,

  setSpaces: (spaces) => set({ spaces }),
  setCurrentSpace: (space) => set({ currentSpace: space }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  reset: () => set({
    spaces: [],
    currentSpace: null,
    isLoading: false,
    error: null,
  }),
}));
