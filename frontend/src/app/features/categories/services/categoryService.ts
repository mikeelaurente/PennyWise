import apiClient from '../../../shared/api/apiClient';
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryQueryParams,
  CategoriesListResponse,
} from '../types';

export const categoryService = {
  async getAllCategories(params: CategoryQueryParams): Promise<CategoriesListResponse> {
    const response = await apiClient<CategoriesListResponse>(
      '/api/categories',
      {
        method: 'GET',
        body: {
          spaceId: params.spaceId,
          search: params.search,
          type: params.type,
          status: params.status,
          page: params.page ?? 1,
          limit: params.limit ?? 10,
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to fetch categories');
    }

    return response.data || { categories: [], total: 0, page: 1, limit: 10 };
  },

  async getCategoryById(id: number): Promise<Category> {
    const response = await apiClient<Category>(
      `/api/categories/${id}`,
      { method: 'GET', body: {} },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to fetch category');
    }

    return response.data as Category;
  },

  async createCategory(input: CreateCategoryInput): Promise<Category> {
    const response = await apiClient<Category>(
      '/api/categories',
      {
        method: 'POST',
        body: {
          spaceId: input.spaceId,
          name: input.name,
          type: input.type,
          status: input.status,
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to create category');
    }

    return response.data as Category;
  },

  async updateCategory(id: number, input: UpdateCategoryInput): Promise<Category> {
    const response = await apiClient<Category>(
      `/api/categories/${id}`,
      {
        method: 'PATCH',
        body: {
          ...(input.name !== undefined && { name: input.name }),
          ...(input.type !== undefined && { type: input.type }),
          ...(input.status !== undefined && { status: input.status }),
          ...(input.spaceId !== undefined && { spaceId: input.spaceId }),
        },
      },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to update category');
    }

    return response.data as Category;
  },

  async deleteCategory(id: number): Promise<void> {
    const response = await apiClient<void>(
      `/api/categories/${id}`,
      { method: 'DELETE', body: {} },
    );

    if (response.status !== 'success') {
      throw new Error(response.message || 'Failed to delete category');
    }
  },
};
