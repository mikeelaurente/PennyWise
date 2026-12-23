/**
 * Account Management Types
 * Defines all TypeScript interfaces for Accounts feature
 */

export type AccountType = 'e-wallet' | 'bank' | 'cash' | 'credit-card' | 'investment';
export type AccountStatus = 'active' | 'archived' | 'closed';

export interface Account {
  id: number;
  user_id: number;
  name: string;
  account_type: AccountType;
  initial_balance: string; // Stored as string centavos (e.g., "123456" = ₱1,234.56)
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountInput {
  name: string;
  accountType: AccountType;
  initialBalance: string; // Input as currency string "1234.56" or centavos "123456"
}

export interface UpdateAccountInput {
  name?: string;
  accountType?: AccountType;
  initialBalance?: string; // Cannot change after transactions exist
}

export interface UpdateAccountStatusInput {
  status: AccountStatus;
}

export interface AccountWithBalance extends Account {
  balance: number; // Derived from initial_balance + transactions (in centavos)
}

export interface GetAccountsFilters {
  search?: string;
  status?: AccountStatus | 'all';
  types?: AccountType[];
}

export interface GetAccountsParams extends GetAccountsFilters {
  page?: number;
  limit?: number;
}

export interface AccountsResponse {
  data: Account[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
