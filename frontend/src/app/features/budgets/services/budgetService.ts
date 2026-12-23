import apiClient from '../../../shared/api/apiClient';
import type {
  Budget,
  CreateBudgetInput,
  UpdateBudgetInput,
  BudgetQueryParams,
  BudgetsListResponse,
} from '../types';

export const budgetService = {
  async getAllBudgets(params: BudgetQueryParams): Promise<BudgetsListResponse> {
    const response = await apiClient<BudgetsListResponse>(
      '/api/budgets',
      {
        method: 'GET',
        body: {
          spaceId: params.spaceId,
          month: params.month,
          year: params.year,
          page: params.page ?? 1,
          limit: params.limit ?? 10,
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to fetch budgets');
    }

    return response.data || { budgets: [], total: 0, page: 1, limit: 10 };
  },

  async getBudgetById(id: number): Promise<Budget> {
    const response = await apiClient<Budget>(
      `/api/budgets/${id}`,
      { method: 'GET', body: {} },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to fetch budget');
    }

    return response.data as Budget;
  },

  async createBudget(input: CreateBudgetInput): Promise<Budget> {
    const response = await apiClient<Budget>(
      '/api/budgets',
      {
        method: 'POST',
        body: {
          spaceId: input.spaceId,
          month: input.month,
          year: input.year,
          categories: input.categories.map((cat) => ({
            categoryId: cat.categoryId,
            amount: cat.amount,
          })),
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to create budget');
    }

    return response.data as Budget;
  },

  async updateBudget(id: number, input: UpdateBudgetInput): Promise<Budget> {
    const response = await apiClient<Budget>(
      `/api/budgets/${id}`,
      {
        method: 'PATCH',
        body: {
          categories: input.categories.map((cat) => ({
            categoryId: cat.categoryId,
            amount: cat.amount,
          })),
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to update budget');
    }

    return response.data as Budget;
  },
};
