import { useEffect } from 'react';
import { useCategoryStore } from '../store/useCategoryStore';
import { categoryService } from '../services/categoryService';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';

export const useLoadCategories = () => {
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { setCategories, setLoading, setError } = useCategoryStore();

  useEffect(() => {
    if (!currentSpace) {
      return;
    }

    const loadCategories = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await categoryService.getAllCategories({
          spaceId: currentSpace.id,
          page: 1,
          limit: 100,
        });
        setCategories(result.categories);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load categories';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, [currentSpace?.id, setCategories, setLoading, setError]);
};
