import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Icon } from '../../../shared/components';
import { budgetService } from '../services/budgetService';
import { useBudgetStore } from '../store/useBudgetStore';
import { BudgetCategoryRow } from '../components/BudgetCategoryRow';
import { formatCurrency } from '../../../shared/utils';

export default function BudgetDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBudget, setCurrentBudget, setError } = useBudgetStore();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBudget = async () => {
      if (!id) return;

      setLoading(true);
      try {
        const budget = await budgetService.getBudgetById(parseInt(id));
        setCurrentBudget(budget);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load budget';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadBudget();
  }, [id, setCurrentBudget, setError]);

  if (!id) {
    return (
      <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
        <div className="text-center py-[64px]">
          <p className="text-[16px] text-[#6B746D]">Budget not found</p>
          <Button
            variant="primary"
            onClick={() => navigate('/budgets')}
            className="mt-[16px]"
          >
            Back to Budgets
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
        <div className="max-w-[1000px] mx-auto">
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[24px] animate-pulse">
            <div className="h-[32px] bg-[#E5E7EB] rounded w-1/3 mb-[16px]" />
            <div className="h-[200px] bg-[#E5E7EB] rounded mb-[16px]" />
            <div className="space-y-[12px]">
              <div className="h-[60px] bg-[#E5E7EB] rounded" />
              <div className="h-[60px] bg-[#E5E7EB] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentBudget) {
    return (
      <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
        <div className="text-center py-[64px]">
          <p className="text-[16px] text-[#6B746D]">Budget not found</p>
          <Button
            variant="primary"
            onClick={() => navigate('/budgets')}
            className="mt-[16px]"
          >
            Back to Budgets
          </Button>
        </div>
      </div>
    );
  }

  const monthName = new Date(currentBudget.year, currentBudget.month - 1).toLocaleString(
    'en-US',
    { month: 'long', year: 'numeric' },
  );

  const totalPlannedInPHP = Math.round(parseFloat(currentBudget.totalPlanned) * 100);
  const percentageSpent = Math.round((currentBudget.totalSpent / totalPlannedInPHP) * 100) || 0;

  return (
    <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
      <div className="max-w-[1000px] mx-auto">
        {/* Page Header */}
        <div className="mb-[32px]">
          <button
            onClick={() => navigate('/budgets')}
            className="inline-flex items-center gap-[8px] text-[14px] text-[#16A34A] hover:text-[#15803D] transition-colors mb-[16px]"
          >
            <Icon name="chevron-left" size={16} />
            Back to Budgets
          </button>

          <div className="flex items-start justify-between gap-[16px]">
            <div>
              <h1 className="text-[28px] font-semibold text-[#17201B]">
                {monthName}
              </h1>
              <p className="text-[13px] text-[#6B746D] mt-[8px]">
                Budget details and category spending
              </p>
            </div>

            <Button
              variant="destructive"
              size="sm"
              title="Delete budget"
            >
              <Icon name="trash" size={16} />
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px] mb-[24px]">
          {/* Total Planned */}
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px]">
            <p className="text-[12px] font-medium text-[#6B746D] mb-[8px]">Total Planned</p>
            <p className="text-[20px] font-semibold text-[#17201B]">
              {formatCurrency(totalPlannedInPHP)}
            </p>
            <p className="text-[11px] text-[#6B746D] mt-[8px]">
              Across {currentBudget.categories.length} categories
            </p>
          </div>

          {/* Total Spent */}
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px]">
            <p className="text-[12px] font-medium text-[#6B746D] mb-[8px]">Total Spent</p>
            <p className="text-[20px] font-semibold text-[#DC2626]">
              {formatCurrency(currentBudget.totalSpent)}
            </p>
            <p className="text-[11px] text-[#6B746D] mt-[8px]">
              {percentageSpent}% of budget
            </p>
          </div>

          {/* Remaining */}
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px]">
            <p className="text-[12px] font-medium text-[#6B746D] mb-[8px]">Remaining</p>
            <p className="text-[20px] font-semibold text-[#16A34A]">
              {formatCurrency(Math.max(0, totalPlannedInPHP - currentBudget.totalSpent))}
            </p>
            <p className="text-[11px] text-[#6B746D] mt-[8px]">
              To stay within budget
            </p>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[20px] mb-[24px]">
          <div className="flex items-center justify-between gap-[16px] mb-[12px]">
            <h2 className="text-[14px] font-semibold text-[#17201B]">Overall Progress</h2>
            <span className="text-[14px] font-semibold text-[#17201B]">
              {percentageSpent}%
            </span>
          </div>

          <div className="relative h-[12px] bg-[#E5E7EB] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#16A34A] transition-all duration-300"
              style={{ width: `${Math.min(100, percentageSpent)}%` }}
            />
          </div>

          <p className="text-[11px] text-[#6B746D] mt-[12px]">
            {percentageSpent < 50 && '✓ On track! Keep it up'}
            {percentageSpent >= 50 && percentageSpent < 80 && '⚠ Halfway there, watch your spending'}
            {percentageSpent >= 80 && percentageSpent < 100 && '⚠ Nearing limit, be careful with expenses'}
            {percentageSpent >= 100 && '✗ Budget exceeded! Consider reducing spending.'}
          </p>
        </div>

        {/* Categories */}
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
          <div className="bg-[#F8FAF9] border-b border-[#E5E7EB] px-[20px] py-[12px]">
            <h2 className="text-[14px] font-semibold text-[#17201B]">
              Categories ({currentBudget.categories.length})
            </h2>
          </div>

          <div className="px-[20px]">
            {currentBudget.categories.length > 0 ? (
              currentBudget.categories.map((category) => (
                <BudgetCategoryRow key={category.categoryId} category={category} />
              ))
            ) : (
              <div className="py-[32px] text-center">
                <p className="text-[14px] text-[#6B746D]">No categories in this budget</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-[24px] text-[12px] text-[#6B746D]">
          <p>Created: {new Date(currentBudget.createdAt).toLocaleString()}</p>
          <p>Updated: {new Date(currentBudget.updatedAt).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
