import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../../shared/utils';
import { Button, Icon } from '../../../shared/components';
import type { Budget } from '../types';

interface BudgetCardProps {
  budget: Budget;
  onDelete?: (id: number) => Promise<void>;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({ budget, onDelete }) => {
  const navigate = useNavigate();

  const monthName = new Date(budget.year, budget.month - 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const isCurrentMonth = () => {
    const now = new Date();
    return now.getMonth() === budget.month - 1 && now.getFullYear() === budget.year;
  };

  const totalPlannedInPHP = Math.round(parseFloat(budget.totalPlanned) * 100);
  const percentageSpent = Math.round((budget.totalSpent / totalPlannedInPHP) * 100) || 0;

  const handleDelete = async () => {
    if (!onDelete) return;

    if (!confirm(`Delete budget for ${monthName}?`)) {
      return;
    }

    try {
      await onDelete(budget.id);
    } catch (error) {
      console.error('Failed to delete budget:', error);
    }
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden hover:shadow-sm transition-shadow">
      {/* Header */}
      <div className="bg-[#F8FAF9] border-b border-[#E5E7EB] px-[16px] py-[12px] flex items-center justify-between">
        <div>
          <div className="flex items-center gap-[8px]">
            <h3 className="text-[16px] font-semibold text-[#17201B]">
              {monthName}
            </h3>
            {isCurrentMonth() && (
              <span className="inline-flex px-[8px] py-[4px] rounded-[6px] text-[10px] font-medium text-white bg-[#16A34A]">
                Current Month
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-[8px]">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/budgets/${budget.id}`)}
            title="View budget details"
          >
            <Icon name="eye" size={16} />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            title="Delete budget"
          >
            <Icon name="trash" size={16} />
          </Button>
        </div>
      </div>

      {/* Overview */}
      <div className="px-[16px] py-[12px] bg-gradient-to-r from-[#DCFCE7] to-[#F0FDF4]">
        <div className="grid grid-cols-2 gap-[12px] mb-[12px] md:grid-cols-3">
          <div>
            <p className="text-[11px] text-[#6B746D] font-medium">Total Planned</p>
            <p className="text-[14px] font-semibold text-[#17201B] mt-[4px]">
              {formatCurrency(totalPlannedInPHP)}
            </p>
          </div>

          <div>
            <p className="text-[11px] text-[#6B746D] font-medium">Total Spent</p>
            <p className="text-[14px] font-semibold text-[#17201B] mt-[4px]">
              {formatCurrency(budget.totalSpent)}
            </p>
          </div>

          <div>
            <p className="text-[11px] text-[#6B746D] font-medium">Remaining</p>
            <p className="text-[14px] font-semibold text-[#17201B] mt-[4px]">
              {formatCurrency(Math.max(0, totalPlannedInPHP - budget.totalSpent))}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-[8px] bg-[#E5E7EB] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#16A34A] transition-all duration-300"
            style={{ width: `${Math.min(100, percentageSpent)}%` }}
          />
        </div>
        <p className="text-[11px] text-[#6B746D] mt-[6px]">
          {percentageSpent}% of budget spent
        </p>
      </div>

      {/* Categories Preview */}
      {budget.categories.length > 0 && (
        <div className="px-[16px] py-[12px] border-t border-[#E5E7EB]">
          <h4 className="text-[12px] font-semibold text-[#17201B] mb-[12px]">
            Categories ({budget.categories.length})
          </h4>

          <div className="space-y-[8px]">
            {budget.categories.slice(0, 3).map((category) => (
              <div key={category.categoryId} className="flex items-center justify-between gap-[12px]">
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-[#17201B] truncate">
                    {category.categoryName}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[12px] font-semibold text-[#17201B]">
                    {formatCurrency(category.actual)}
                  </p>
                </div>
              </div>
            ))}

            {budget.categories.length > 3 && (
              <p className="text-[11px] text-[#6B746D] italic">
                +{budget.categories.length - 3} more categories
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
