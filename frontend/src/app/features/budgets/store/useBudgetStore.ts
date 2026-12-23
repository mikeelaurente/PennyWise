import { create } from 'zustand';
import type { Budget } from '../types';

interface BudgetStore {
  budgets: Budget[];
  currentBudget: Budget | null;
  loading: boolean;
  error: string | null;

  setBudgets: (budgets: Budget[]) => void;
  setCurrentBudget: (budget: Budget | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useBudgetStore = create<BudgetStore>((set) => ({
  budgets: [],
  currentBudget: null,
  loading: false,
  error: null,

  setBudgets: (budgets) => set({ budgets }),
  setCurrentBudget: (budget) => set({ currentBudget: budget }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
