/**
 * Transaction API Service
 * Centralized API client for all Transaction-related endpoints
 */

import apiClient from '../../../shared/api/apiClient';
import type {
  Transaction,
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionQueryParams,
  TransactionsListResponse,
} from '../types';

export const transactionService = {
  async getAllTransactions(params: TransactionQueryParams): Promise<TransactionsListResponse> {
    const queryString = new URLSearchParams();
    queryString.append('spaceId', params.spaceId.toString());
    if (params.accountId) queryString.append('accountId', params.accountId.toString());
    if (params.categoryId) queryString.append('categoryId', params.categoryId.toString());
    if (params.dateFrom) queryString.append('dateFrom', params.dateFrom);
    if (params.dateTo) queryString.append('dateTo', params.dateTo);
    if (params.type) queryString.append('type', params.type);
    if (params.search) queryString.append('search', params.search);
    queryString.append('page', (params.page ?? 1).toString());
    queryString.append('limit', (params.limit ?? 20).toString());

    const response = await apiClient<TransactionsListResponse>(
      `/transactions?${queryString.toString()}`,
      { method: 'GET' },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to fetch transactions');
    }

    return response.data || { transactions: [], total: 0, page: 1, limit: 20, hasMore: false };
  },

  async getTransactionById(id: number): Promise<Transaction> {
    const response = await apiClient<Transaction>(
      `/transactions/${id}`,
      { method: 'GET' },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to fetch transaction');
    }

    return response.data as Transaction;
  },

  async createTransaction(input: CreateTransactionInput): Promise<Transaction | Transaction[]> {
    const response = await apiClient<Transaction | Transaction[]>(
      '/transactions',
      {
        method: 'POST',
        body: {
          spaceId: input.spaceId,
          accountId: input.accountId,
          type: input.type,
          date: input.date,
          description: input.description,
          amount: input.amount,
          ...(input.categoryId && { categoryId: input.categoryId }),
          ...(input.toAccountId && { toAccountId: input.toAccountId }),
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to create transaction');
    }

    return response.data as Transaction | Transaction[];
  },

  async updateTransaction(id: number, input: UpdateTransactionInput): Promise<Transaction> {
    const response = await apiClient<Transaction>(
      `/transactions/${id}`,
      {
        method: 'PATCH',
        body: {
          ...(input.description !== undefined && { description: input.description }),
          ...(input.amount !== undefined && { amount: input.amount }),
          ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
          ...(input.date !== undefined && { date: input.date }),
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to update transaction');
    }

    return response.data as Transaction;
  },

  async deleteTransaction(id: number): Promise<void> {
    const response = await apiClient<void>(
      `/transactions/${id}`,
      { method: 'DELETE' },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to delete transaction');
    }
  },
};
