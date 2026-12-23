/**
 * Load Accounts Hook
 * Automatically loads all user accounts and exposes state management
 */

import { useEffect } from 'react';
import { useAccountStore } from '../store/useAccountStore';
import { accountService } from '../services/accountService';

export const useLoadAccounts = () => {
  const { setAccounts, setIsLoading, setError, accounts } = useAccountStore();

  useEffect(() => {
    const loadAccounts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await accountService.getAllAccounts({
          limit: 100, // Load all accounts at once
        });
        setAccounts(data);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to load accounts';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadAccounts();
  }, [setAccounts, setIsLoading, setError]);

  return { accounts, isLoading: useAccountStore((s) => s.isLoading), error: useAccountStore((s) => s.error) };
};
