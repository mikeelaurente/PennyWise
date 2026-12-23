/**
 * Account Details Page
 * View and edit account details, manage account status
 */

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader, Button, Input, Card, Skeleton, ErrorState, Dialog } from '../../../shared/components';
import { useAccountStore } from '../store/useAccountStore';
import { accountService } from '../services/accountService';
import { formatCurrency } from '../../../shared/utils';
import type { Account, AccountType } from '../types';

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  'e-wallet': 'E-Wallet',
  bank: 'Bank',
  cash: 'Cash',
  'credit-card': 'Credit Card',
  investment: 'Investment',
};

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'e-wallet', label: 'E-Wallet (GCash, PayMaya, etc.)' },
  { value: 'bank', label: 'Bank Account' },
  { value: 'cash', label: 'Cash' },
  { value: 'credit-card', label: 'Credit Card' },
  { value: 'investment', label: 'Investment' },
];

export const AccountDetailsPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { updateAccount } = useAccountStore();

  const [account, setAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<AccountType>('e-wallet');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const accountId = id ? parseInt(id, 10) : null;

  useEffect(() => {
    if (!accountId) {
      setError('Invalid account ID');
      setIsLoading(false);
      return;
    }

    const loadAccount = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await accountService.getAccountById(accountId);
        setAccount(data);
        setEditName(data.name);
        setEditType(data.account_type);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to load account';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadAccount();
  }, [accountId]);

  const handleSave = async () => {
    if (!account || !editName.trim()) {
      setSaveError('Account name is required');
      return;
    }

    setSaveError(null);
    setIsSaving(true);

    try {
      const updated = await accountService.updateAccount(account.id, {
        name: editName.trim(),
        accountType: editType,
      });

      setAccount(updated);
      updateAccount(updated);
      setIsEditing(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save account';
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!account) return;

    setIsArchiving(true);

    try {
      const updated = await accountService.updateAccountStatus(account.id, {
        status: 'archived',
      });

      setAccount(updated);
      updateAccount(updated);
      setShowArchiveDialog(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to archive account';
      setSaveError(message);
    } finally {
      setIsArchiving(false);
    }
  };

  const handleRetry = () => {
    if (accountId) {
      window.location.reload();
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Account Details" />
        <Card>
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/3 rounded" />
            <Skeleton className="h-6 w-1/4 rounded" />
            <Skeleton className="h-20 w-full rounded" />
          </div>
        </Card>
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="space-y-6">
        <PageHeader title="Account Details" />
        <ErrorState
          title="Failed to load account"
          description={error || 'Account not found'}
          action={{ label: 'Retry', onClick: handleRetry }}
        />
      </div>
    );
  }

  const balance = parseInt(account.initial_balance || '0', 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader title="Account Details" />

      {/* Error Message */}
      {saveError && (
        <Card className="border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-red-900">Error</p>
              <p className="text-sm text-red-700">{saveError}</p>
            </div>
            <button
              onClick={() => setSaveError(null)}
              className="text-red-700 hover:text-red-900"
            >
              ✕
            </button>
          </div>
        </Card>
      )}

      {/* Account Card */}
      <Card>
        <div className="space-y-6">
          {/* Title & Status */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{account.name}</h1>
              <p className="mt-1 text-sm text-gray-600">
                {ACCOUNT_TYPE_LABELS[account.account_type]}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                account.status === 'active'
                  ? 'bg-green-100 text-green-800'
                  : account.status === 'archived'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
              }`}
            >
              {account.status.charAt(0).toUpperCase() + account.status.slice(1)}
            </span>
          </div>

          {/* Balance */}
          <div className="border-t border-gray-200 pt-6">
            <p className="text-xs text-gray-500">Account Balance</p>
            <p className="text-3xl font-bold text-green-600">
              {formatCurrency(balance)}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Initial balance + transactions
            </p>
          </div>

          {/* Edit Mode */}
          {isEditing ? (
            <div className="border-t border-gray-200 pt-6 space-y-4">
              <h3 className="font-semibold text-gray-900">Edit Account</h3>

              <div>
                <label htmlFor="edit-name" className="block text-sm font-medium text-gray-700">
                  Account Name
                </label>
                <Input
                  id="edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              <div>
                <label htmlFor="edit-type" className="block text-sm font-medium text-gray-700">
                  Account Type
                </label>
                <select
                  id="edit-type"
                  value={editType}
                  onChange={(e) => setEditType(e.target.value as AccountType)}
                  disabled={isSaving}
                  className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                >
                  {ACCOUNT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setIsEditing(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="border-t border-gray-200 pt-6 flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setIsEditing(true)}
                disabled={account.status !== 'active'}
              >
                Edit
              </Button>
              {account.status === 'active' && (
                <Button
                  variant="destructive"
                  onClick={() => setShowArchiveDialog(true)}
                >
                  Archive
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={() => navigate('/app/accounts')}
              >
                Back to List
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Info */}
      <Card className="bg-blue-50">
        <div className="text-sm text-blue-900">
          <p className="font-semibold">📌 Account Information</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li>
              <strong>Created:</strong>{' '}
              {new Date(account.created_at).toLocaleDateString()}
            </li>
            <li>
              <strong>Last Updated:</strong>{' '}
              {new Date(account.updated_at).toLocaleDateString()}
            </li>
            <li>
              <strong>Balance:</strong> Derived from initial balance + all
              transactions
            </li>
          </ul>
        </div>
      </Card>

      {/* Archive Dialog */}
      <Dialog
        isOpen={showArchiveDialog}
        onClose={() => setShowArchiveDialog(false)}
        title="Archive Account?"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Are you sure you want to archive {account.name}? You can reactivate it later.
          </p>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              onClick={handleArchive}
              disabled={isArchiving}
            >
              {isArchiving ? 'Archiving...' : 'Archive'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setShowArchiveDialog(false)}
              disabled={isArchiving}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
