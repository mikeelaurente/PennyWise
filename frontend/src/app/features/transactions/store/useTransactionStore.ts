import { create } from 'zustand';
import type { Transaction } from '../types';

interface TransactionStore {
  transactions: Transaction[];
  currentTransaction: Transaction | null;
  loading: boolean;
  error: string | null;

  setTransactions: (transactions: Transaction[]) => void;
  setCurrentTransaction: (transaction: Transaction | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addTransaction: (transaction: Transaction) => void;
  removeTransaction: (id: number) => void;
  updateTransaction: (id: number, updates: Partial<Transaction>) => void;
  reset: () => void;
}

export const useTransactionStore = create<TransactionStore>((set) => ({
  transactions: [],
  currentTransaction: null,
  loading: false,
  error: null,

  setTransactions: (transactions) => set({ transactions }),
  setCurrentTransaction: (transaction) => set({ currentTransaction: transaction }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    })),

  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),

  updateTransaction: (id, updates) =>
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
      currentTransaction:
        state.currentTransaction?.id === id
          ? { ...state.currentTransaction, ...updates }
          : state.currentTransaction,
    })),

  reset: () =>
    set({
      transactions: [],
      currentTransaction: null,
      loading: false,
      error: null,
    }),
}));
