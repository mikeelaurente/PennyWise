import { create } from 'zustand';
import type { Category } from '../types';

interface CategoryStore {
  categories: Category[];
  currentCategory: Category | null;
  loading: boolean;
  error: string | null;

  setCategories: (categories: Category[]) => void;
  setCurrentCategory: (category: Category | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  currentCategory: null,
  loading: false,
  error: null,

  setCategories: (categories) => set({ categories }),
  setCurrentCategory: (category) => set({ currentCategory: category }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
