import { useState } from 'react';
import { Button, Input, Select, Card } from '../../../shared/components';
import { useCategoryStore } from '../../categories/store/useCategoryStore';
import { useAccountStore } from '../../accounts/store/useAccountStore';
import { transactionService } from '../services/transactionService';
import { TRANSACTION_TYPES } from '../types';
import type { Transaction, TransactionType } from '../types';

interface TransactionFormProps {
  transaction?: Transaction;
  onSuccess?: (transaction: Transaction | Transaction[]) => void;
  onCancel?: () => void;
  spaceId: number;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  transaction,
  onSuccess,
  onCancel,
  spaceId,
}) => {
  const { categories } = useCategoryStore();
  const { accounts } = useAccountStore();

  const [type, setType] = useState<TransactionType>(transaction?.type || 'expense');
  const [date, setDate] = useState(transaction?.date || new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState(transaction?.description || '');
  const [amount, setAmount] = useState(transaction?.amount ? (transaction.amount / 100).toString() : '');
  const [categoryId, setCategoryId] = useState(transaction?.categoryId?.toString() || '');
  const [accountId, setAccountId] = useState(transaction?.accountId?.toString() || '');
  const [toAccountId, setToAccountId] = useState(transaction?.toAccountId?.toString() || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getFilteredCategories = () => {
    return categories.filter((cat) => {
      if (type === 'income') return cat.type === 'income';
      if (type === 'expense') return cat.type === 'expense';
      return false;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (!accountId) {
      setError('Account is required');
      return;
    }

    if (type !== 'transfer' && !categoryId) {
      setError('Category is required');
      return;
    }

    if (type === 'transfer' && !toAccountId) {
      setError('Transfer destination is required');
      return;
    }

    if (type === 'transfer' && accountId === toAccountId) {
      setError('Cannot transfer to the same account');
      return;
    }

    setIsSubmitting(true);

    try {
      const amountInCentavos = Math.round(parseFloat(amount) * 100);

      if (transaction) {
        const updated = await transactionService.updateTransaction(transaction.id, {
          description,
          date,
          amount: amountInCentavos,
          categoryId: categoryId ? parseInt(categoryId) : undefined,
        });
        onSuccess?.(updated);
      } else {
        const created = await transactionService.createTransaction({
          spaceId,
          accountId: parseInt(accountId),
          type,
          date,
          description,
          amount: amountInCentavos,
          categoryId: categoryId ? parseInt(categoryId) : undefined,
          toAccountId: type === 'transfer' ? parseInt(toAccountId) : undefined,
        });
        onSuccess?.(created);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save transaction';
      setError(message);
      console.error('Error saving transaction:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCategories = getFilteredCategories();

  return (
    <form onSubmit={handleSubmit} className="space-y-[16px]">
      {error && (
        <Card className="bg-[#FEE2E2] border border-[#FECACA] p-[12px]">
          <p className="text-[13px] text-[#991B1B]">{error}</p>
        </Card>
      )}

      {/* Type Selection */}
      {!transaction && (
        <div>
          <label className="block text-[12px] font-semibold text-[#17201B] mb-[8px]">
            Type
          </label>
          <div className="flex gap-[8px]">
            {Object.entries(TRANSACTION_TYPES).map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={() => setType(value)}
                className={`flex-1 px-[12px] py-[10px] rounded-[8px] text-[13px] font-medium transition-colors ${
                  type === value
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-[#F3F4F6] text-[#17201B] hover:bg-[#E5E7EB]'
                }`}
              >
                {value.charAt(0).toUpperCase() + value.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Date */}
      <Input
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      {/* Account Selection */}
      <Select
        label={type === 'transfer' ? 'From Account' : 'Account'}
        value={accountId}
        onChange={(e) => setAccountId(e.target.value)}
        required
        options={accounts.map((acc) => ({
          value: acc.id.toString(),
          label: acc.name,
        }))}
      />

      {/* Transfer To Account */}
      {type === 'transfer' && (
        <Select
          label="To Account"
          value={toAccountId}
          onChange={(e) => setToAccountId(e.target.value)}
          required
          options={accounts
            .filter((acc) => acc.id.toString() !== accountId)
            .map((acc) => ({
              value: acc.id.toString(),
              label: acc.name,
            }))}
        />
      )}

      {/* Description */}
      <Input
        label="Description"
        type="text"
        placeholder="e.g., Coffee at Starbucks"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />

      {/* Category (for income/expense only) */}
      {type !== 'transfer' && (
        <Select
          label="Category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          options={filteredCategories.map((cat) => ({
            value: cat.id.toString(),
            label: cat.name,
          }))}
        />
      )}

      {/* Amount */}
      <Input
        label="Amount (PHP)"
        type="number"
        placeholder="0.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        step="0.01"
        min="0"
        required
      />

      {/* Actions */}
      <div className="flex gap-[8px] pt-[8px]">
        <Button
          type="submit"
          className="flex-1"
          disabled={isSubmitting}
          isLoading={isSubmitting}
        >
          {transaction ? 'Update Transaction' : 'Create Transaction'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};
