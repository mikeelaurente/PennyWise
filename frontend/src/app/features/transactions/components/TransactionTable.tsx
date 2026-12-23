import { TransactionRow } from './TransactionRow';
import { Skeleton } from '../../../shared/components';
import type { Transaction } from '../types';

interface TransactionTableProps {
  transactions: Transaction[];
  loading?: boolean;
  onDelete?: (id: number) => Promise<void>;
  onEdit?: (id: number) => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  loading = false,
  onDelete,
  onEdit,
}) => {
  if (loading) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
        <table className="w-full">
          <thead className="bg-[#F3F4F6] border-b border-[#E5E7EB]">
            <tr>
              <th className="px-[16px] py-[12px] text-left text-[12px] font-semibold text-[#6B746D]">
                Date
              </th>
              <th className="px-[16px] py-[12px] text-left text-[12px] font-semibold text-[#6B746D]">
                Description
              </th>
              <th className="px-[16px] py-[12px] text-left text-[12px] font-semibold text-[#6B746D]">
                Category
              </th>
              <th className="px-[16px] py-[12px] text-right text-[12px] font-semibold text-[#6B746D]">
                Amount
              </th>
              <th className="px-[16px] py-[12px] text-right text-[12px] font-semibold text-[#6B746D]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="border-b border-[#E5E7EB]">
                <td className="px-[16px] py-[12px]">
                  <Skeleton className="w-[80px] h-[16px]" />
                </td>
                <td className="px-[16px] py-[12px]">
                  <Skeleton className="w-[200px] h-[16px]" />
                </td>
                <td className="px-[16px] py-[12px]">
                  <Skeleton className="w-[80px] h-[16px]" />
                </td>
                <td className="px-[16px] py-[12px]">
                  <Skeleton className="w-[80px] h-[16px] ml-auto" />
                </td>
                <td className="px-[16px] py-[12px]">
                  <Skeleton className="w-[60px] h-[32px] ml-auto" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[32px] text-center">
        <p className="text-[14px] text-[#6B746D] mb-[8px]">No transactions yet</p>
        <p className="text-[12px] text-[#6B746D]">
          Create your first transaction to get started
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[12px] overflow-hidden">
      <table className="w-full">
        <thead className="bg-[#F3F4F6] border-b border-[#E5E7EB]">
          <tr>
            <th className="px-[16px] py-[12px] text-left text-[12px] font-semibold text-[#6B746D]">
              Date
            </th>
            <th className="px-[16px] py-[12px] text-left text-[12px] font-semibold text-[#6B746D]">
              Description
            </th>
            <th className="px-[16px] py-[12px] text-left text-[12px] font-semibold text-[#6B746D]">
              Category
            </th>
            <th className="px-[16px] py-[12px] text-right text-[12px] font-semibold text-[#6B746D]">
              Amount
            </th>
            <th className="px-[16px] py-[12px] text-right text-[12px] font-semibold text-[#6B746D]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
