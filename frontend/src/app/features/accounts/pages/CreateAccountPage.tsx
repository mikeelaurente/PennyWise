/**
 * Create Account Page
 * Form to create a new financial account
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Button, Input, Card, ErrorState } from '../../../shared/components';
import { useAccountStore } from '../store/useAccountStore';
import { accountService } from '../services/accountService';
import { parseCurrency } from '../../../shared/utils';
import type { AccountType } from '../types';

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'e-wallet', label: 'E-Wallet (GCash, PayMaya, etc.)' },
  { value: 'bank', label: 'Bank Account' },
  { value: 'cash', label: 'Cash' },
  { value: 'credit-card', label: 'Credit Card' },
  { value: 'investment', label: 'Investment' },
];

export const CreateAccountPage = () => {
  const navigate = useNavigate();
  const { addAccount } = useAccountStore();

  const [formData, setFormData] = useState({
    name: '',
    accountType: 'e-wallet' as AccountType,
    initialBalance: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Account name is required';
    } else if (formData.name.length > 100) {
      errors.name = 'Account name must be at most 100 characters';
    }

    if (!formData.initialBalance.trim()) {
      errors.initialBalance = 'Initial balance is required';
    } else {
      try {
        parseCurrency(formData.initialBalance);
      } catch {
        errors.initialBalance =
          'Initial balance must be a valid number (e.g., 1234.56)';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const newAccount = await accountService.createAccount({
        name: formData.name.trim(),
        accountType: formData.accountType,
        initialBalance: formData.initialBalance.trim(),
      });

      addAccount(newAccount);
      navigate('/app/accounts', {
        replace: true,
        state: { successMessage: `Account "${newAccount.name}" created successfully!` },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to create account';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Create Account"
        description="Set up a new financial account to track your money"
      />

      {/* Error Message */}
      {error && (
        <ErrorState
          title="Failed to create account"
          description={error}
        />
      )}

      {/* Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Account Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Account Name
            </label>
            <p className="mb-2 text-xs text-gray-500">
              e.g., My GCash, BPI Savings, Emergency Fund
            </p>
            <Input
              id="name"
              type="text"
              placeholder="Enter account name"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (validationErrors.name) {
                  setValidationErrors({ ...validationErrors, name: '' });
                }
              }}
              disabled={isLoading}
              maxLength={100}
              aria-invalid={!!validationErrors.name}
              aria-describedby={validationErrors.name ? 'name-error' : undefined}
            />
            {validationErrors.name && (
              <p id="name-error" className="mt-1 text-sm text-red-600">
                {validationErrors.name}
              </p>
            )}
          </div>

          {/* Account Type */}
          <div>
            <label htmlFor="accountType" className="block text-sm font-medium text-gray-700">
              Account Type
            </label>
            <select
              id="accountType"
              value={formData.accountType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  accountType: e.target.value as AccountType,
                })
              }
              disabled={isLoading}
              className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
            >
              {ACCOUNT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Initial Balance */}
          <div>
            <label htmlFor="initialBalance" className="block text-sm font-medium text-gray-700">
              Initial Balance
            </label>
            <p className="mb-2 text-xs text-gray-500">
              Enter the current balance (e.g., 1234.56 for ₱1,234.56)
            </p>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">₱</span>
              <Input
                id="initialBalance"
                type="text"
                placeholder="0.00"
                value={formData.initialBalance}
                onChange={(e) => {
                  setFormData({ ...formData, initialBalance: e.target.value });
                  if (validationErrors.initialBalance) {
                    setValidationErrors({
                      ...validationErrors,
                      initialBalance: '',
                    });
                  }
                }}
                disabled={isLoading}
                inputMode="decimal"
                aria-invalid={!!validationErrors.initialBalance}
                aria-describedby={
                  validationErrors.initialBalance
                    ? 'balance-error'
                    : undefined
                }
              />
            </div>
            {validationErrors.initialBalance && (
              <p id="balance-error" className="mt-1 text-sm text-red-600">
                {validationErrors.initialBalance}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Creating...' : 'Create Account'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/app/accounts')}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      {/* Info */}
      <Card className="bg-blue-50">
        <div className="text-sm text-blue-900">
          <p className="font-semibold">💡 Tip</p>
          <p className="mt-1">
            Once you create an account, you can link it to multiple Spaces without
            creating duplicates. The account balance is always derived from your
            initial balance plus all transactions.
          </p>
        </div>
      </Card>
    </div>
  );
};
