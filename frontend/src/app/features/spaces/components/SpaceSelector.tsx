import { useState, useRef, useEffect } from 'react';
import { Button } from '../../../shared/components/Button';
import { useSpaceStore } from '../store/useSpaceStore';
import { spaceService } from '../services/spaceService';
import type { Space } from '../types';

interface SpaceSelectorProps {
  onSpaceSelect?: (space: Space) => void;
}

export const SpaceSelector = ({ onSpaceSelect }: SpaceSelectorProps) => {
  const { spaces, currentSpace, setSpaces, setCurrentSpace } = useSpaceStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Load spaces on mount
  useEffect(() => {
    const loadSpaces = async () => {
      setIsLoading(true);
      try {
        const spacesData = await spaceService.getAllSpaces(undefined, undefined, 1, 100);
        setSpaces(spacesData);

        // Set current space to first space if not set
        if (!currentSpace && spacesData && spacesData.length > 0) {
          setCurrentSpace(spacesData[0]);
          onSpaceSelect?.(spacesData[0]);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load spaces';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    if (spaces.length === 0 && !currentSpace) {
      loadSpaces();
    }
  }, [spaces, currentSpace, setSpaces, setCurrentSpace, onSpaceSelect]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleSelectSpace = (space: Space) => {
    setCurrentSpace(space);
    onSpaceSelect?.(space);
    setIsOpen(false);
  };

  if (isLoading && spaces.length === 0) {
    return (
      <div className="px-4 py-2">
        <div className="animate-pulse h-10 bg-gray-200 rounded" />
      </div>
    );
  }

  if (!currentSpace && spaces.length === 0) {
    return (
      <div className="px-4 py-2 text-sm text-gray-600">
        No spaces available
      </div>
    );
  }

  return (
    <div ref={menuRef} className="px-4 py-2 relative">
      <Button
        variant="secondary"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between px-3 py-2 text-left"
        disabled={isLoading}
      >
        <span className="truncate font-medium text-gray-900">
          {currentSpace?.name || 'Select Space'}
        </span>
        <span className="ml-2 text-gray-500">▼</span>
      </Button>

      {isOpen && spaces.length > 0 && (
        <div className="absolute top-full left-4 right-4 mt-1 bg-white border border-gray-200 rounded shadow-lg z-50 overflow-hidden">
          <div className="max-h-64 overflow-y-auto">
            {spaces.map((space) => (
              <button
                key={space.id}
                onClick={() => handleSelectSpace(space)}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  currentSpace?.id === space.id
                    ? 'bg-green-50 text-green-900 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {space.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
};
