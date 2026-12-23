export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: number;
  spaceId: number;
  accountId: number;
  accountName: string;
  type: TransactionType;
  date: string; // ISO 8601
  description: string;
  amount: number; // centavos (PHP)
  categoryId?: number | null;
  categoryName?: string | null;
  toAccountId?: number | null; // for transfers only
  toAccountName?: string | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionInput {
  spaceId: number;
  accountId: number;
  type: TransactionType;
  date: string;
  description: string;
  amount: number; // centavos
  categoryId?: number; // required for income/expense
  toAccountId?: number; // required for transfer
}

export interface UpdateTransactionInput {
  description?: string;
  amount?: number;
  categoryId?: number;
  date?: string;
}

export interface TransactionQueryParams {
  spaceId: number;
  accountId?: number;
  categoryId?: number;
  dateFrom?: string;
  dateTo?: string;
  type?: TransactionType;
  search?: string;
  page?: number;
  limit?: number;
}

export interface TransactionsListResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export const TRANSACTION_TYPES = {
  INCOME: 'income' as const,
  EXPENSE: 'expense' as const,
  TRANSFER: 'transfer' as const,
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Income',
  expense: 'Expense',
  transfer: 'Transfer',
};

export const TRANSACTION_TYPE_COLORS: Record<TransactionType, string> = {
  income: '#16A34A', // green
  expense: '#DC2626', // red
  transfer: '#2563EB', // blue
};
