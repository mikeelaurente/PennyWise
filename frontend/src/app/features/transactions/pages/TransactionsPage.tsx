import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Icon, Input, Select, PageHeader } from '../../../shared/components';
import { formatCurrency } from '../../../shared/utils';
import { useLoadTransactions } from '../hooks/useLoadTransactions';
import { useTransactionStore } from '../store/useTransactionStore';
import { transactionService } from '../services/transactionService';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';
import { useAccountStore } from '../../accounts/store/useAccountStore';
import { useCategoryStore } from '../../categories/store/useCategoryStore';
import { TransactionTable } from '../components/TransactionTable';
import type { TransactionType } from '../types';

function TransactionsPage() {
  const navigate = useNavigate();
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { transactions, loading, error, setTransactions, setError } = useTransactionStore();
  const { accounts } = useAccountStore();
  const { categories } = useCategoryStore();

  const [accountId, setAccountId] = useState<number | undefined>();
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [type, setType] = useState<TransactionType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useLoadTransactions({
    accountId,
    categoryId,
    dateFrom,
    dateTo,
    type: type === 'all' ? undefined : type,
    search: search || undefined,
    page,
  });

  const handleDelete = async (id: number) => {
    try {
      await transactionService.deleteTransaction(id);
      setTransactions(transactions.filter((t) => t.id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete transaction';
      setError(message);
    }
  };

  const handleEdit = (id: number) => {
    navigate(`/transactions/${id}/edit`);
  };

  // Calculate totals
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  if (!currentSpace) {
    return (
      <div className="p-[24px] text-center">
        <p className="text-[14px] text-[#6B746D]">Please select a space first</p>
      </div>
    );
  }

  return (
    <div className="p-[24px] space-y-[24px]">
      {/* Header */}
      <div className="flex justify-between items-center">
        <PageHeader
          title="Transactions"
          description={`All transactions for ${currentSpace.name}`}
        />
        <Button onClick={() => navigate('/transactions/new')}>
          <Icon name="plus" size={18} />
          New Transaction
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px]">
        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px]">
          <p className="text-[11px] text-[#6B746D] font-medium">Total Income</p>
          <p className="text-[20px] font-semibold text-[#16A34A] mt-[8px]">
            +{formatCurrency(totalIncome)}
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px]">
          <p className="text-[11px] text-[#6B746D] font-medium">Total Expense</p>
          <p className="text-[20px] font-semibold text-[#DC2626] mt-[8px]">
            -{formatCurrency(totalExpense)}
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px]">
          <p className="text-[11px] text-[#6B746D] font-medium">Net Change</p>
          <p
            className={`text-[20px] font-semibold mt-[8px] ${
              totalIncome - totalExpense >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
            }`}
          >
            {totalIncome - totalExpense >= 0 ? '+' : '-'}
            {formatCurrency(Math.abs(totalIncome - totalExpense))}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[16px] mb-[24px] space-y-[12px] md:flex md:gap-[12px] md:space-y-0">
        <div className="flex-1 relative">
          <Input
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-[36px]"
            type="text"
          />
          <Icon
            name="search"
            size={16}
            className="absolute left-[12px] top-1/2 transform -translate-y-1/2 text-[#6B746D]"
          />
        </div>

        <Select
          value={accountId?.toString() || ''}
          onChange={(e) => {
            setAccountId(e.target.value ? parseInt(e.target.value) : undefined);
            setPage(1);
          }}
          options={[
            { value: '', label: 'All Accounts' },
            ...accounts.map((acc) => ({
              value: acc.id.toString(),
              label: acc.name,
            })),
          ]}
        />

        <Select
          value={categoryId?.toString() || ''}
          onChange={(e) => {
            setCategoryId(e.target.value ? parseInt(e.target.value) : undefined);
            setPage(1);
          }}
          options={[
            { value: '', label: 'All Categories' },
            ...categories.map((cat) => ({
              value: cat.id.toString(),
              label: cat.name,
            })),
          ]}
        />

        <Select
          value={type}
          onChange={(e) => {
            setType(e.target.value as TransactionType | 'all');
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Types' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expense' },
            { value: 'transfer', label: 'Transfer' },
          ]}
        />

        <Input
          type="date"
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPage(1);
          }}
        />

        <Input
          type="date"
          value={dateTo}
          onChange={(e) => {
            setDateTo(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-[12px] p-[12px]">
          <p className="text-[13px] text-[#991B1B]">{error}</p>
        </div>
      )}

      {/* Transactions Table */}
      <TransactionTable
        transactions={transactions}
        loading={loading}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      {/* Pagination */}
      {transactions.length > 0 && (
        <div className="flex justify-center gap-[8px]">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="px-[12px] py-[8px] text-[13px] text-[#17201B]">
            Page {page}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default TransactionsPage;
