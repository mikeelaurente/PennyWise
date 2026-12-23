import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Icon, Input } from '../../../shared/components';
import { budgetService } from '../services/budgetService';
import { useBudgetStore } from '../store/useBudgetStore';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';
import { useCategoryStore } from '../../categories/store/useCategoryStore';
import { useLoadCategories } from '../../categories/hooks/useLoadCategories';

export default function CreateBudgetPage() {
  const navigate = useNavigate();
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { budgets, setBudgets } = useBudgetStore();
  const { categories } = useCategoryStore();

  useLoadCategories();

  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [selectedCategories, setSelectedCategories] = useState<Map<number, string>>(new Map());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCategoryToggle = (categoryId: number, currentAmount: string) => {
    const newSelected = new Map(selectedCategories);
    if (newSelected.has(categoryId)) {
      newSelected.delete(categoryId);
    } else {
      newSelected.set(categoryId, currentAmount || '');
    }
    setSelectedCategories(newSelected);
  };

  const handleAmountChange = (categoryId: number, amount: string) => {
    const newSelected = new Map(selectedCategories);
    newSelected.set(categoryId, amount);
    setSelectedCategories(newSelected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentSpace) {
      setError('Please select a space first');
      return;
    }

    if (selectedCategories.size === 0) {
      setError('Select at least one category');
      return;
    }

    // Validate amounts
    for (const [, amount] of selectedCategories) {
      if (!amount || parseFloat(amount) <= 0) {
        setError(`Amount for all categories must be greater than 0`);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const categoryArray = Array.from(selectedCategories).map(([categoryId, amount]) => ({
        categoryId,
        amount,
      }));

      const newBudget = await budgetService.createBudget({
        spaceId: currentSpace.id,
        month,
        year,
        categories: categoryArray,
      });

      setBudgets([...budgets, newBudget]);
      navigate('/budgets');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create budget';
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

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i).toLocaleString('en-US', { month: 'long' }),
  }));

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  const expenseCategories = categories.filter((cat) => cat.type === 'expense' && cat.status === 'active');

  return (
    <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
      <div className="max-w-[800px] mx-auto">
        {/* Page Header */}
        <div className="mb-[32px]">
          <button
            onClick={() => navigate('/budgets')}
            className="inline-flex items-center gap-[8px] text-[14px] text-[#16A34A] hover:text-[#15803D] transition-colors mb-[16px]"
          >
            <Icon name="chevron-left" size={16} />
            Back to Budgets
          </button>

          <h1 className="text-[28px] font-semibold text-[#17201B]">
            Create Budget
          </h1>
          <p className="text-[13px] text-[#6B746D] mt-[8px]">
            Set spending limits for {currentSpace.name}
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[24px]">
          <form onSubmit={handleSubmit} className="space-y-[24px]">
            {/* Error State */}
            {error && (
              <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-[12px] p-[12px]">
                <p className="text-[14px] font-medium text-[#991B1B]">{error}</p>
              </div>
            )}

            {/* Month & Year Section */}
            <div className="bg-[#F8FAF9] border border-[#E5E7EB] rounded-[12px] p-[16px]">
              <h3 className="text-[14px] font-semibold text-[#17201B] mb-[16px]">
                Budget Period
              </h3>

              <div className="grid grid-cols-2 gap-[12px]">
                <div>
                  <label className="block text-[12px] font-medium text-[#6B746D] mb-[8px]">
                    Month *
                  </label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(parseInt(e.target.value))}
                    disabled={isSubmitting}
                    className="w-full px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                  >
                    {months.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#6B746D] mb-[8px]">
                    Year *
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value))}
                    disabled={isSubmitting}
                    className="w-full px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Categories Section */}
            <div>
              <h3 className="text-[14px] font-semibold text-[#17201B] mb-[12px]">
                Set Category Limits ({selectedCategories.size} selected)
              </h3>

              {expenseCategories.length === 0 ? (
                <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-[12px] p-[12px]">
                  <p className="text-[13px] text-[#92400E]">
                    No active expense categories found. Create categories first.
                  </p>
                </div>
              ) : (
                <div className="space-y-[12px] max-h-[400px] overflow-y-auto">
                  {expenseCategories.map((category) => {
                    const isSelected = selectedCategories.has(category.id);
                    const amount = selectedCategories.get(category.id) || '';

                    return (
                      <div
                        key={category.id}
                        className="flex items-end gap-[12px] p-[12px] border border-[#E5E7EB] rounded-[8px] hover:bg-[#F9FAFB] transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleCategoryToggle(category.id, amount)}
                          disabled={isSubmitting}
                          className="w-[16px] h-[16px] rounded border-[#D1D5DB] text-[#16A34A] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        />

                        <div className="flex-1 min-w-0">
                          <label className="block text-[13px] font-medium text-[#17201B] mb-[6px]">
                            {category.name}
                          </label>

                          {isSelected && (
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={amount}
                              onChange={(e) => handleAmountChange(category.id, e.target.value)}
                              disabled={isSubmitting}
                              step="0.01"
                              min="0"
                              required={isSelected}
                              className="text-[13px]"
                            />
                          )}
                        </div>

                        {isSelected && (
                          <div className="text-[13px] font-medium text-[#6B746D] flex-shrink-0">
                            ₱{amount ? parseFloat(amount).toFixed(2) : '0.00'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Summary */}
            {selectedCategories.size > 0 && (
              <div className="bg-[#DCFCE7] border border-[#BBEF63] rounded-[12px] p-[12px]">
                <p className="text-[13px] text-[#166534]">
                  Total budget: ₱
                  {Array.from(selectedCategories.values())
                    .reduce((sum, amount) => sum + parseFloat(amount || '0'), 0)
                    .toFixed(2)}
                </p>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex gap-[12px] pt-[20px] border-t border-[#E5E7EB]">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/budgets')}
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
                Create Budget
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
