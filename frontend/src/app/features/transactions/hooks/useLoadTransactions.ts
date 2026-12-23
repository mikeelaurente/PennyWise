import { useEffect } from 'react';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';
import { useTransactionStore } from '../store/useTransactionStore';
import { transactionService } from '../services/transactionService';
import type { TransactionQueryParams } from '../types';

interface UseLoadTransactionsOptions {
  accountId?: number;
  categoryId?: number;
  dateFrom?: string;
  dateTo?: string;
  type?: 'income' | 'expense' | 'transfer';
  search?: string;
  page?: number;
  limit?: number;
}

export function useLoadTransactions(options: UseLoadTransactionsOptions = {}) {
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { setTransactions, setLoading, setError } = useTransactionStore();

  useEffect(() => {
    if (!currentSpace) return;

    const loadTransactions = async () => {
      setLoading(true);
      setError(null);

      try {
        const params: TransactionQueryParams = {
          spaceId: currentSpace.id,
          accountId: options.accountId,
          categoryId: options.categoryId,
          dateFrom: options.dateFrom,
          dateTo: options.dateTo,
          type: options.type,
          search: options.search,
          page: options.page ?? 1,
          limit: options.limit ?? 20,
        };

        const result = await transactionService.getAllTransactions(params);
        setTransactions(result.transactions);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load transactions';
        setError(message);
        console.error('Error loading transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, [
    currentSpace,
    options.accountId,
    options.categoryId,
    options.dateFrom,
    options.dateTo,
    options.type,
    options.search,
    options.page,
    options.limit,
    setTransactions,
    setLoading,
    setError,
  ]);
}
