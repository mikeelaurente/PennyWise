import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Icon, Card, PageHeader, Skeleton } from '../../../shared/components';
import { TransactionForm } from '../components/TransactionForm';
import { useTransactionStore } from '../store/useTransactionStore';
import { transactionService } from '../services/transactionService';

export default function EditTransactionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTransaction, setCurrentTransaction, loading, setError } = useTransactionStore();

  useEffect(() => {
    if (!id) return;

    const loadTransaction = async () => {
      try {
        const transaction = await transactionService.getTransactionById(parseInt(id));
        setCurrentTransaction(transaction);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load transaction';
        setError(message);
      }
    };

    loadTransaction();
  }, [id, setCurrentTransaction, setError]);

  const handleSuccess = () => {
    navigate('/transactions');
  };

  const handleDelete = async () => {
    if (!currentTransaction) return;

    if (!confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      await transactionService.deleteTransaction(currentTransaction.id);
      navigate('/transactions');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete transaction';
      setError(message);
    }
  };

  if (loading) {
    return (
      <div className="p-[24px]">
        <div className="flex items-center gap-[16px] mb-[24px]">
          <Skeleton className="w-[40px] h-[40px]" />
          <div>
            <Skeleton className="w-[200px] h-[24px] mb-[8px]" />
            <Skeleton className="w-[300px] h-[16px]" />
          </div>
        </div>

        <Card className="max-w-[600px] p-[24px] space-y-[16px]">
          <Skeleton className="w-full h-[40px]" />
          <Skeleton className="w-full h-[40px]" />
          <Skeleton className="w-full h-[40px]" />
        </Card>
      </div>
    );
  }

  if (!currentTransaction) {
    return (
      <div className="p-[24px] text-center">
        <p className="text-[14px] text-[#6B746D]">Transaction not found</p>
      </div>
    );
  }

  return (
    <div className="p-[24px]">
      {/* Header */}
      <div className="flex items-center gap-[16px] mb-[24px]">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/transactions')}
        >
          <Icon name="chevron-left" size={20} />
        </Button>
        <PageHeader
          title="Edit Transaction"
          description="Update transaction details"
        />
      </div>

      {/* Form Card */}
      <Card className="max-w-[600px] p-[24px] space-y-[24px]">
        <TransactionForm
          transaction={currentTransaction}
          spaceId={currentTransaction.spaceId}
          onSuccess={handleSuccess}
          onCancel={() => navigate('/transactions')}
        />

        {/* Delete Button */}
        <div className="border-t border-[#E5E7EB] pt-[24px]">
          <Button
            variant="destructive"
            onClick={handleDelete}
            className="w-full"
          >
            <Icon name="trash" size={18} />
            Delete Transaction
          </Button>
        </div>
      </Card>
    </div>
  );
}
