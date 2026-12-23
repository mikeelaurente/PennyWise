export const CATEGORY_TYPES = ['income', 'expense'] as const;
export const CATEGORY_STATUS = ['active', 'archived', 'closed'] as const;

export type CategoryType = typeof CATEGORY_TYPES[number];
export type CategoryStatus = typeof CATEGORY_STATUS[number];

export interface Category {
  id: number;
  spaceId: number;
  name: string;
  type: CategoryType;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryInput {
  spaceId: number;
  name: string;
  type: CategoryType;
  status: CategoryStatus;
}

export interface UpdateCategoryInput {
  spaceId?: number;
  name?: string;
  type?: CategoryType;
  status?: CategoryStatus;
}

export interface CategoryQueryParams {
  spaceId: number;
  search?: string;
  type?: CategoryType;
  status?: CategoryStatus;
  page?: number;
  limit?: number;
}

export interface CategoriesListResponse {
  categories: Category[];
  total: number;
  page: number;
  limit: number;
}
