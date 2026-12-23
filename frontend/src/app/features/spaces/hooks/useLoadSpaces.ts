import { useEffect, useState } from 'react';
import { useSpaceStore } from '../store/useSpaceStore';
import { spaceService } from '../services/spaceService';

export const useLoadSpaces = () => {
  const { spaces, setSpaces, setIsLoading, setError } = useSpaceStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isInitialized) return;

    const loadSpaces = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const spacesData = await spaceService.getAllSpaces();
        // spacesData is now directly an array
        setSpaces(spacesData || []);
        setIsInitialized(true);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load spaces';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadSpaces();
  }, [isInitialized, setSpaces, setIsLoading, setError]);

  return { spaces, isLoading: useSpaceStore((s) => s.isLoading), error: useSpaceStore((s) => s.error) };
};

export const useCurrentSpace = () => {
  return useSpaceStore((state) => state.currentSpace);
};

export const useSetCurrentSpace = () => {
  return useSpaceStore((state) => state.setCurrentSpace);
};
