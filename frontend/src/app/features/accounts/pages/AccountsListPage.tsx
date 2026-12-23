/**
 * Accounts List Page
 * Displays all user accounts in a grid/list view with filtering options
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Button, Card, Skeleton, ErrorState } from '../../../shared/components';
import { useLoadAccounts } from '../hooks/useLoadAccounts';
import { useAccountStore } from '../store/useAccountStore';
import { accountService } from '../services/accountService';
import { AccountCard } from '../components/AccountCard';
import type { AccountStatus } from '../types';

export const AccountsListPage = () => {
  const navigate = useNavigate();
  const { accounts, isLoading, error } = useLoadAccounts();
  const { updateAccount } = useAccountStore();
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('active');
  const [archiveError, setArchiveError] = useState<string | null>(null);

  const filteredAccounts = accounts.filter((account) => {
    if (statusFilter === 'all') return true;
    return account.status === statusFilter;
  });

  const handleArchive = async (accountId: number) => {
    try {
      setArchiveError(null);
      const updated = await accountService.updateAccountStatus(accountId, {
        status: 'archived',
      });
      updateAccount(updated);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to archive account';
      setArchiveError(message);
    }
  };

  const handleRetry = async () => {
    window.location.reload();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Accounts" description="View and manage your financial accounts" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Accounts" />
        <ErrorState
          title="Failed to load accounts"
          description={error}
          action={{ label: 'Retry', onClick: handleRetry }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Accounts"
        description="View and manage your financial accounts"
      />

      {/* Error Message */}
      {archiveError && (
        <Card className="border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-red-900">Error</p>
              <p className="text-sm text-red-700">{archiveError}</p>
            </div>
            <button
              onClick={() => setArchiveError(null)}
              className="text-red-700 hover:text-red-900"
            >
              ✕
            </button>
          </div>
        </Card>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Filter */}
        <div className="flex gap-2">
          {(['active', 'archived', 'all'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Create Button */}
        <Button
          onClick={() => navigate('/app/accounts/create')}
        >
          + Create Account
        </Button>
      </div>

      {/* Accounts Grid */}
      {filteredAccounts.length === 0 ? (
        <Card className="text-center">
          <div className="py-12">
            <p className="text-gray-600">
              {statusFilter === 'all'
                ? 'No accounts yet. Create your first account!'
                : `No ${statusFilter} accounts.`}
            </p>
            {statusFilter === 'all' && (
              <Button
                onClick={() => navigate('/app/accounts/create')}
                className="mt-4"
              >
                Create Account
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAccounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onClick={() => navigate(`/app/accounts/${account.id}`)}
              onEdit={() => navigate(`/app/accounts/${account.id}`)}
              onArchive={() => handleArchive(account.id)}
            />
          ))}
        </div>
      )}

      {/* Summary */}
      {filteredAccounts.length > 0 && (
        <Card className="bg-gray-50">
          <p className="text-sm text-gray-600">
            Showing {filteredAccounts.length} of {accounts.length} accounts
          </p>
        </Card>
      )}
    </div>
  );
};
