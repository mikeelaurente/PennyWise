/**
 * Account API Service
 * Centralized API client for all Account-related endpoints
 */

import apiClient from '../../../shared/api/apiClient';
import type {
  Account,
  CreateAccountInput,
  UpdateAccountInput,
  UpdateAccountStatusInput,
  GetAccountsParams,
} from '../types';

const API_BASE = '/accounts';

/**
 * Get all accounts for current user with optional filtering and pagination
 */
export const getAllAccounts = async (
  params?: GetAccountsParams
): Promise<Account[]> => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.search) queryParams.append('search', params.search);
  if (params?.status && params.status !== 'all') {
    queryParams.append('status', params.status);
  }
  if (params?.types && params.types.length > 0) {
    queryParams.append('types', params.types.join(','));
  }

  const query = queryParams.toString();
  const response = await apiClient<Account[]>(
    query ? `${API_BASE}?${query}` : API_BASE,
    { method: 'GET' }
  );

  if (response.status !== 'success' || !response.data) {
    throw new Error(response.message || 'Failed to fetch accounts');
  }

  // Response data might be array directly or wrapped in pagination object
  return Array.isArray(response.data) ? response.data : response.data;
};

/**
 * Get a single account by ID
 */
export const getAccountById = async (accountId: number): Promise<Account> => {
  const response = await apiClient<Account>(`${API_BASE}/${accountId}`, {
    method: 'GET',
  });

  if (response.status !== 'success' || !response.data) {
    throw new Error(response.message || 'Account not found');
  }

  return response.data;
};

/**
 * Create a new account
 * Note: initialBalance should be provided as a string (currency or centavos)
 */
export const createAccount = async (
  input: CreateAccountInput
): Promise<Account> => {
  const response = await apiClient<Account>(API_BASE, {
    method: 'POST',
    body: {
      name: input.name,
      accountType: input.accountType,
      initialBalance: input.initialBalance,
    },
  });

  if (response.status !== 'success' || !response.data) {
    throw new Error(response.message || 'Failed to create account');
  }

  return response.data;
};

/**
 * Update account details (name, type)
 * Note: initialBalance cannot be updated after transactions exist
 */
export const updateAccount = async (
  accountId: number,
  input: UpdateAccountInput
): Promise<Account> => {
  const payload: Record<string, unknown> = {};

  if (input.name !== undefined) {
    payload.name = input.name;
  }
  if (input.accountType !== undefined) {
    payload.accountType = input.accountType;
  }
  if (input.initialBalance !== undefined) {
    payload.initialBalance = input.initialBalance;
  }

  const response = await apiClient<Account>(`${API_BASE}/${accountId}`, {
    method: 'PATCH',
    body: payload,
  });

  if (response.status !== 'success' || !response.data) {
    throw new Error(response.message || 'Failed to update account');
  }

  return response.data;
};

/**
 * Update account status (active, archived, closed)
 */
export const updateAccountStatus = async (
  accountId: number,
  input: UpdateAccountStatusInput
): Promise<Account> => {
  const response = await apiClient<Account>(
    `${API_BASE}/${accountId}/status`,
    {
      method: 'PATCH',
      body: {
        status: input.status,
      },
    }
  );

  if (response.status !== 'success' || !response.data) {
    throw new Error(response.message || 'Failed to update account status');
  }

  return response.data;
};

export const accountService = {
  getAllAccounts,
  getAccountById,
  createAccount,
  updateAccount,
  updateAccountStatus,
};
