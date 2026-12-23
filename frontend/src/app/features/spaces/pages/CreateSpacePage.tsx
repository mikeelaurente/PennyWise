import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import { Card } from '../../../shared/components/Card';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ErrorState } from '../../../shared/components/ErrorState';
import { useSpaceStore } from '../store/useSpaceStore';
import { spaceService } from '../services/spaceService';
import type { SpaceType, CreateSpaceInput } from '../types';

export const CreateSpacePage = () => {
  const navigate = useNavigate();
  const { setSpaces, setCurrentSpace } = useSpaceStore();
  
  const [formData, setFormData] = useState<CreateSpaceInput>({
    name: '',
    type: 'individual',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, type: e.target.value as SpaceType }));
    if (fieldErrors.type) {
      setFieldErrors((prev) => ({ ...prev, type: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Space name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Space name must be at least 2 characters';
    } else if (formData.name.length > 100) {
      errors.name = 'Space name must be at most 100 characters';
    }

    if (!formData.type) {
      errors.type = 'Space type is required';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const newSpace = await spaceService.createSpace(formData);
      setCurrentSpace(newSpace);
      
      // Reload spaces list
      const spacesData = await spaceService.getAllSpaces();
      setSpaces(spacesData);

      navigate('/app/spaces');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create space';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md">
        <PageHeader
          title="Create Space"
          description="Set up a new financial space for personal use or sharing with others."
        />

        {error && (
          <div className="mb-6">
            <ErrorState
              title="Failed to create space"
              description={error}
              action={{
                label: 'Dismiss',
                onClick: () => setError(null),
              }}
            />
          </div>
        )}

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Space Name */}
            <Input
              id="name"
              name="name"
              label="Space Name"
              type="text"
              placeholder="e.g., Mikee Personal"
              value={formData.name}
              onChange={handleInputChange}
              error={fieldErrors.name}
              required
              maxLength={100}
            />

            {/* Space Type */}
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-900 mb-1.5">
                Space Type
              </label>
              <select
                id="type"
                value={formData.type}
                onChange={handleTypeChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="individual">Personal (Just me)</option>
                <option value="shared">Shared (With others)</option>
              </select>
              {fieldErrors.type && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.type}</p>
              )}
            </div>

            {/* Help text */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-900">
                <strong>Tip:</strong> You can invite members later and change the type anytime.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/app/spaces')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? 'Creating...' : 'Create Space'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};
