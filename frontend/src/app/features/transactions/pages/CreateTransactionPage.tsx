import { useNavigate } from 'react-router-dom';
import { Button, Icon, Card, PageHeader } from '../../../shared/components';
import { TransactionForm } from '../components/TransactionForm';
import { useSpaceStore } from '../../spaces/store/useSpaceStore';
import { useTransactionStore } from '../store/useTransactionStore';
import type { Transaction } from '../types';

export default function CreateTransactionPage() {
  const navigate = useNavigate();
  const currentSpace = useSpaceStore((state) => state.currentSpace);
  const { addTransaction } = useTransactionStore();

  const handleSuccess = (transaction: Transaction | Transaction[]) => {
    if (Array.isArray(transaction)) {
      transaction.forEach((t) => addTransaction(t));
    } else {
      addTransaction(transaction);
    }
    navigate('/transactions');
  };

  if (!currentSpace) {
    return (
      <div className="p-[24px] text-center">
        <p className="text-[14px] text-[#6B746D]">Please select a space first</p>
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
          title="New Transaction"
          description="Record a new transaction for this space"
        />
      </div>

      {/* Form Card */}
      <Card className="max-w-[600px] p-[24px]">
        <TransactionForm
          spaceId={currentSpace.id}
          onSuccess={handleSuccess}
          onCancel={() => navigate('/transactions')}
        />
      </Card>
    </div>
  );
}
