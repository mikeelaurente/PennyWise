import { useState } from 'react';
import { Button, Icon, Badge } from '../../../shared/components';
import { formatCurrency, formatDate } from '../../../shared/utils';
import { TRANSACTION_TYPE_COLORS } from '../types';
import type { Transaction } from '../types';

interface TransactionRowProps {
  transaction: Transaction;
  onDelete?: (id: number) => Promise<void>;
  onEdit?: (id: number) => void;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  onDelete,
  onEdit,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;

    if (!confirm(`Delete this ${transaction.type}?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await onDelete(transaction.id);
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getTypeIcon = () => {
    switch (transaction.type) {
      case 'income':
        return '↓';
      case 'expense':
        return '↑';
      case 'transfer':
        return '↔';
      default:
        return '•';
    }
  };

  const getAmountColor = () => {
    if (transaction.type === 'income') return 'text-[#16A34A]';
    if (transaction.type === 'expense') return 'text-[#DC2626]';
    return 'text-[#2563EB]';
  };

  const getAmountSign = () => {
    if (transaction.type === 'income') return '+';
    if (transaction.type === 'transfer') return '';
    return '-';
  };

  return (
    <tr className="border-b border-[#E5E7EB] hover:bg-[#F8FAF9] transition-colors">
      {/* Date */}
      <td className="px-[16px] py-[12px] text-[12px] text-[#17201B]">
        {formatDate(transaction.date)}
      </td>

      {/* Type & Description */}
      <td className="px-[16px] py-[12px]">
        <div className="flex items-center gap-[8px]">
          <span
            className="text-[14px] font-semibold"
            style={{ color: TRANSACTION_TYPE_COLORS[transaction.type] }}
          >
            {getTypeIcon()}
          </span>
          <div>
            <p className="text-[13px] font-medium text-[#17201B]">
              {transaction.description}
            </p>
            <p className="text-[11px] text-[#6B746D]">
              {transaction.type === 'transfer'
                ? `${transaction.accountName} → ${transaction.toAccountName}`
                : transaction.accountName}
            </p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="px-[16px] py-[12px]">
        {transaction.categoryName ? (
          <Badge variant="default">
            {transaction.categoryName}
          </Badge>
        ) : (
          <span className="text-[11px] text-[#6B746D]">—</span>
        )}
      </td>

      {/* Amount */}
      <td className={`px-[16px] py-[12px] text-right text-[13px] font-semibold ${getAmountColor()}`}>
        {getAmountSign()}
        {formatCurrency(transaction.amount)}
      </td>

      {/* Actions */}
      <td className="px-[16px] py-[12px] text-right">
        <div className="flex justify-end gap-[8px]">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit?.(transaction.id)}
            title="Edit transaction"
            disabled={isDeleting}
          >
            <Icon name="pencil" size={16} />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            title="Delete transaction"
            disabled={isDeleting}
            isLoading={isDeleting}
          >
            <Icon name="trash" size={16} />
          </Button>
        </div>
      </td>
    </tr>
  );
};
