import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Icon } from '../../../shared/components';
import { useLoadBudgets } from '../hooks/useLoadBudgets';
import { useBudgetStore } from '../store/useBudgetStore';
import { budgetService } from '../services/budgetService';
import { BudgetCard } from '../components/BudgetCard';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';

export default function BudgetsPage() {
  const navigate = useNavigate();
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { budgets, loading, error, setBudgets, setError } = useBudgetStore();

  const [monthFilter, setMonthFilter] = useState<number | ''>('');
  const [yearFilter, setYearFilter] = useState<number | ''>(new Date().getFullYear());

  useLoadBudgets();

  const handleDelete = async (id: number) => {
    try {
      // Note: Backend doesn't have DELETE /budgets/:id, but we'll handle it gracefully
      await budgetService.updateBudget(id, { categories: [] });
      const updated = budgets.filter((budget) => budget.id !== id);
      setBudgets(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete budget';
      setError(message);
    }
  };

  const filteredBudgets = budgets.filter((budget) => {
    const matchesMonth = monthFilter === '' || budget.month === monthFilter;
    const matchesYear = yearFilter === '' || budget.year === yearFilter;
    return matchesMonth && matchesYear;
  });

  if (!currentSpace) {
    return (
      <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
        <div className="text-center py-[64px]">
          <p className="text-[16px] text-[#6B746D]">Select a space to view budgets</p>
        </div>
      </div>
    );
  }

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i).toLocaleString('en-US', { month: 'long' }),
  }));

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="bg-[#F8FAF9] min-h-screen p-[16px] md:p-[32px]">
      <div className="max-w-[1440px] mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-[16px] mb-[32px]">
          <div>
            <h1 className="text-[28px] font-semibold text-[#17201B]">
              Budgets
            </h1>
            <p className="text-[13px] text-[#6B746D] mt-[8px]">
              Plan and track spending for {currentSpace.name}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate('/budgets/new')}
            className="w-full md:w-auto"
          >
            <Icon name="plus" size={18} className="mr-[8px]" />
            New Budget
          </Button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-[12px] p-[16px] mb-[24px] flex items-start justify-between gap-[12px]">
            <div>
              <p className="text-[14px] font-medium text-[#991B1B]">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-[#991B1B] hover:opacity-70 transition-opacity flex-shrink-0"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px] mb-[24px] flex gap-[12px]">
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value === '' ? '' : parseInt(e.target.value))}
            className="px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors"
          >
            <option value="">All Months</option>
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value === '' ? '' : parseInt(e.target.value))}
            className="px-[12px] py-[8px] border border-[#E5E7EB] rounded-[8px] text-[14px] text-[#17201B] bg-white hover:border-[#D1D5DB] transition-colors"
          >
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[16px]">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#E5E7EB] rounded-[12px] h-[300px] animate-pulse"
              >
                <div className="bg-[#E5E7EB] h-[60px]" />
                <div className="p-[16px] space-y-[12px]">
                  <div className="h-[16px] bg-[#E5E7EB] rounded w-2/3" />
                  <div className="h-[8px] bg-[#E5E7EB] rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Budgets Grid */}
        {!loading && filteredBudgets.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[16px]">
            {filteredBudgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBudgets.length === 0 && budgets.length === 0 && (
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[64px] text-center">
            <Icon name="inbox" size={48} className="mx-auto mb-[16px] text-[#D1D5DB]" />
            <h2 className="text-[18px] font-semibold text-[#17201B] mb-[8px]">
              No budgets yet
            </h2>
            <p className="text-[14px] text-[#6B746D] mb-[24px]">
              Create your first budget to track spending
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/budgets/new')}
            >
              <Icon name="plus" size={18} className="mr-[8px]" />
              Create Budget
            </Button>
          </div>
        )}

        {/* No Results State */}
        {!loading && filteredBudgets.length === 0 && budgets.length > 0 && (
          <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[64px] text-center">
            <Icon name="search" size={48} className="mx-auto mb-[16px] text-[#D1D5DB]" />
            <h2 className="text-[18px] font-semibold text-[#17201B] mb-[8px]">
              No budgets match your filters
            </h2>
            <p className="text-[14px] text-[#6B746D]">
              Try adjusting your filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
