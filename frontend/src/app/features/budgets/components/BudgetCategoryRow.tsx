import { formatCurrency } from '../../../shared/utils';
import type { BudgetCategory } from '../types';

interface BudgetCategoryRowProps {
  category: BudgetCategory;
}

export const BudgetCategoryRow: React.FC<BudgetCategoryRowProps> = ({ category }) => {
  const getProgressColor = () => {
    if (category.percentage < 50) return '#16A34A'; // green
    if (category.percentage < 80) return '#D97706'; // orange
    return '#DC2626'; // red
  };

  const plannedInPHP = Math.round(parseFloat(category.amount) * 100);
  const percentageDisplay = Math.min(100, Math.round(category.percentage));

  return (
    <div className="border-b border-[#E5E7EB] py-[16px] last:border-b-0">
      <div className="flex items-center justify-between gap-[12px] mb-[8px]">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-[8px]">
            <h4 className="text-[14px] font-semibold text-[#17201B]">
              {category.categoryName}
            </h4>
            <span
              className="inline-flex px-[6px] py-[2px] rounded-[4px] text-[10px] font-medium text-white"
              style={{
                backgroundColor: category.type === 'expense' ? '#DC2626' : '#16A34A',
              }}
            >
              {category.type === 'expense' ? 'Expense' : 'Income'}
            </span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[13px] font-semibold text-[#17201B]">
            {formatCurrency(category.actual)}
          </p>
          <p className="text-[11px] text-[#6B746D]">
            of {formatCurrency(plannedInPHP)}
          </p>
        </div>
      </div>

      <div className="relative h-[8px] bg-[#E5E7EB] rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${percentageDisplay}%`,
            backgroundColor: getProgressColor(),
          }}
        />
      </div>

      <div className="flex items-center justify-between mt-[8px]">
        <p className="text-[11px] text-[#6B746D]">
          Remaining: {formatCurrency(Math.max(0, category.remaining))}
        </p>
        <p className="text-[11px] font-medium text-[#17201B]">
          {percentageDisplay}%
        </p>
      </div>
    </div>
  );
};
