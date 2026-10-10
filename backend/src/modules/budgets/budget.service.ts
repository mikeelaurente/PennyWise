import * as BudgetRepository from '../../db/repositories/budgets.js';
import * as CategoryRepository from '../../db/repositories/categories.js';
import { AppError } from '../../shared/utils/app-error.util.js';
import type { BudgetQueryParams, CreateBudgetInput, UpdateBudgetInput } from './budget.schema.js';

const validateCategories = async (
  userId: number,
  spaceId: number,
  categories: UpdateBudgetInput['categories'],
) => {
  if (new Set(categories.map((category) => category.categoryId)).size !== categories.length) {
    throw new AppError(400, 'A category may appear only once in a budget.');
  }
  for (const allocation of categories) {
    const category = await CategoryRepository.getCategoryById(allocation.categoryId, userId);
    if (!category || String(category.space_id) !== String(spaceId)) {
      throw new AppError(404, 'Category not found in this space.');
    }
  }
};

export const getAllBudgets = async (
  userId: number,
  { spaceId, month, year, page, limit }: BudgetQueryParams,
) => {
  if (!await CategoryRepository.isSpaceMember(userId, spaceId)) {
    throw new AppError(404, 'Space not found.');
  }
  return BudgetRepository.getAllBudgets(userId, spaceId, { month, year }, limit, limit * (page - 1));
};

export const getBudgetById = async (id: number, userId: number) => {
  const budget = await BudgetRepository.getBudgetById(id, userId);
  if (!budget) throw new AppError(404, 'Budget not found.');
  const categories = await BudgetRepository.getBudgetProgress(id, userId);
  return { ...budget, categories };
};

export const createBudget = async (userId: number, input: CreateBudgetInput) => {
  if (!await CategoryRepository.isSpaceMember(userId, input.spaceId)) {
    throw new AppError(404, 'Space not found.');
  }
  const existing = await BudgetRepository.checkExistingBudget(input.spaceId, input.month, input.year);
  if (existing) throw new AppError(409, 'Budget already exists for this space and month.');
  await validateCategories(userId, input.spaceId, input.categories);
  try {
    return await BudgetRepository.createBudget({
      space_id: input.spaceId, month: input.month, year: input.year,
    }, input.categories.map((category) => ({ category_id: category.categoryId, amount: category.amount })));
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error &&
      error.code === '23505' && 'constraint' in error && error.constraint === 'unique_space_budget') {
      throw new AppError(409, 'Budget already exists for this space and month.');
    }
    throw error;
  }
};

export const updateBudget = async (id: number, userId: number, input: UpdateBudgetInput) => {
  const budget = await BudgetRepository.getBudgetById(id, userId);
  if (!budget) throw new AppError(404, 'Budget not found.');
  await validateCategories(userId, budget.space_id, input.categories);
  const updated = await BudgetRepository.updateBudget(id, userId,
    input.categories.map((category) => ({ category_id: category.categoryId, amount: category.amount })));
  if (!updated) throw new AppError(404, 'Budget not found.');
  return updated;
};
