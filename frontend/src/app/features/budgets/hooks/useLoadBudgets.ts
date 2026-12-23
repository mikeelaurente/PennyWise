import { useEffect } from 'react';
import { useBudgetStore } from '../store/useBudgetStore';
import { budgetService } from '../services/budgetService';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';

export const useLoadBudgets = () => {
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { setBudgets, setLoading, setError } = useBudgetStore();

  useEffect(() => {
    if (!currentSpace) {
      return;
    }

    const loadBudgets = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await budgetService.getAllBudgets({
          spaceId: currentSpace.id,
          page: 1,
          limit: 100,
        });
        setBudgets(result.budgets);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load budgets';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadBudgets();
  }, [currentSpace?.id, setBudgets, setLoading, setError]);
};
