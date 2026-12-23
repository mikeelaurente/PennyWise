import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Icon, Input } from '../../../shared/components';
import { categoryService } from '../services/categoryService';
import { useCategoryStore } from '../store/useCategoryStore';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';
import type { CategoryType, CategoryStatus } from '../types';

export default function CreateCategoryPage() {
  const navigate = useNavigate();
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { categories, setCategories } = useCategoryStore();

  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('expense');
  const [status, setStatus] = useState<CategoryStatus>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentSpace) {
      setError('Please select a space first');
      return;
    }

    if (!name.trim()) {
      setError('Category name is required');
      return;
    }

    setIsSubmitting(true);

    try {
      const newCategory = await categoryService.createCategory({
        spaceId: currentSpace.id,
        name: name.trim(),
        type,
        status,
      });

      setCategories([...categories, newCategory]);
      navigate('/categories');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create category';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentSpace) {
    return (
      <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[16px] text-[#6B746D]">Select a space first</p>
          <Button
            variant="primary"
            onClick={() => navigate('/spaces')}
            className="mt-[16px]"
          >
            Go to Spaces
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
      <div className="max-w-[600px] mx-auto">
        {/* Page Header */}
        <div className="mb-[32px]">
          <button
            onClick={() => navigate('/categories')}
            className="inline-flex items-center gap-[8px] text-[14px] text-[#16A34A] hover:text-[#15803D] transition-colors mb-[16px]"
          >
            <Icon name="chevron-left" size={16} />
            Back to Categories
          </button>

          <h1 className="text-[28px] font-semibold text-[#17201B]">
            Create Category
          </h1>
          <p className="text-[13px] text-[#6B746D] mt-[8px]">
            Add a new category to organize transactions in {currentSpace.name}
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[24px]">
          <form onSubmit={handleSubmit} className="space-y-[20px]">
            {/* Error State */}
            {error && (
              <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-[12px] p-[12px]">
                <p className="text-[14px] font-medium text-[#991B1B]">{error}</p>
              </div>
            )}

            {/* Name Field */}
            <div>
              <label className="block text-[14px] font-medium text-[#17201B] mb-[8px]">
                Category Name *
              </label>
              <Input
                type="text"
                placeholder="e.g., Groceries, Salary, Utilities"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            {/* Type Field */}
            <div>
              <label className="block text-[14px] font-medium text-[#17201B] mb-[8px]">
                Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CategoryType)}
                disabled={isSubmitting}
                className="w-full px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                required
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <p className="text-[12px] text-[#6B746D] mt-[6px]">
                {type === 'expense'
                  ? 'Use this for spending categories'
                  : 'Use this for income sources'}
              </p>
            </div>

            {/* Status Field */}
            <div>
              <label className="block text-[14px] font-medium text-[#17201B] mb-[8px]">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CategoryStatus)}
                disabled={isSubmitting}
                className="w-full px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                required
              >
                <option value="active">Active</option>
                <option value="archived">Archived</option>
                <option value="closed">Closed</option>
              </select>
              <p className="text-[12px] text-[#6B746D] mt-[6px]">
                Start with Active unless you want to hide it
              </p>
            </div>

            {/* Form Actions */}
            <div className="flex gap-[12px] pt-[20px] border-t border-[#E5E7EB]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/categories')}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                className="flex-1"
              >
                Create Category
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
