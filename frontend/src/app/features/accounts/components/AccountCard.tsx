/**
 * Account Card Component
 * Displays a single account with balance and quick actions
 */

import { formatCurrency } from '../../../shared/utils';
import { Button } from '../../../shared/components';
import type { Account } from '../types';

interface AccountCardProps {
  account: Account;
  onEdit?: (account: Account) => void;
  onArchive?: (account: Account) => void;
  onClick?: () => void;
}

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  'e-wallet': 'E-Wallet',
  bank: 'Bank',
  cash: 'Cash',
  'credit-card': 'Credit Card',
  investment: 'Investment',
};

const ACCOUNT_STATUS_BADGES: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  archived: 'bg-yellow-100 text-yellow-800',
  closed: 'bg-red-100 text-red-800',
};

export const AccountCard = ({
  account,
  onEdit,
  onArchive,
  onClick,
}: AccountCardProps) => {
  const balance = parseInt(account.initial_balance || '0', 10);
  const statusClass = ACCOUNT_STATUS_BADGES[account.status] || 'bg-gray-100 text-gray-800';

  return (
    <div
      onClick={onClick}
      className={`rounded-lg border border-gray-200 bg-white p-4 ${
        onClick ? 'cursor-pointer hover:shadow-md' : ''
      } transition-shadow`}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{account.name}</h3>
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${statusClass}`}
        >
          {account.status.charAt(0).toUpperCase() + account.status.slice(1)}
        </span>
      </div>

      {/* Account Type */}
      <p className="mb-2 text-sm text-gray-600">
        {ACCOUNT_TYPE_LABELS[account.account_type] || account.account_type}
      </p>

      {/* Balance */}
      <div className="mb-4 py-2">
        <p className="text-xs text-gray-500">Balance</p>
        <p className="text-xl font-bold text-green-600">
          {formatCurrency(balance)}
        </p>
      </div>

      {/* Actions */}
      {(onEdit || onArchive) && (
        <div className="flex gap-2">
          {onEdit && (
            <Button
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(account);
              }}
            >
              Edit
            </Button>
          )}
          {onArchive && account.status === 'active' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onArchive(account);
              }}
            >
              Archive
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
