import type { Request, Response } from 'express';
import * as BudgetService from './budget.service.js';
import { budgetQuerySchema, createBudgetSchema, updateBudgetSchema } from './budget.schema.js';
import { idParamSchema } from '../../shared/schema/common.schema.js';
import { asyncHandler } from '../../shared/utils/async-handler.util.js';

export const createBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = createBudgetSchema.parse(req.body);
  const budget = await BudgetService.createBudget(req.user!.id, input);
  return res.status(201).json({ status: 'ok', message: 'Budget created successfully.', data: budget });
});

export const getAllBudgetsHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = budgetQuerySchema.parse(req.query);
  const budgets = await BudgetService.getAllBudgets(req.user!.id, input);
  return res.status(200).json({ status: 'ok', message: 'Budgets retrieved successfully.', data: budgets });
});

export const getBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const budget = await BudgetService.getBudgetById(id, req.user!.id);
  return res.status(200).json({ status: 'ok', message: 'Budget retrieved successfully.', data: budget });
});

export const updateBudgetHandler = asyncHandler(async (req: Request, res: Response) => {
  const { id } = idParamSchema.parse(req.params);
  const input = updateBudgetSchema.parse(req.body);
  const budget = await BudgetService.updateBudget(id, req.user!.id, input);
  return res.status(200).json({ status: 'ok', message: 'Budget updated successfully.', data: budget });
});
