export interface BudgetCategory {
  id: number;
  categoryId: number;
  categoryName: string;
  type: 'income' | 'expense';
  amount: string; // decimal string from backend
  actual: number; // centavos
  remaining: number; // centavos
  percentage: number; // 0-100
}

export interface Budget {
  id: number;
  spaceId: number;
  month: number; // 1-12
  year: number; // e.g., 2026
  categories: BudgetCategory[];
  totalPlanned: string; // decimal string
  totalSpent: number; // centavos
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetCategoryInput {
  categoryId: number;
  amount: string; // decimal string
}

export interface CreateBudgetInput {
  spaceId: number;
  month: number;
  year: number;
  categories: CreateBudgetCategoryInput[];
}

export interface UpdateBudgetInput {
  categories: CreateBudgetCategoryInput[];
}

export interface BudgetQueryParams {
  spaceId: number;
  month?: number;
  year?: number;
  page?: number;
  limit?: number;
}

export interface BudgetsListResponse {
  budgets: Budget[];
  total: number;
  page: number;
  limit: number;
}
