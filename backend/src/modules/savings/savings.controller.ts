import type { Request, Response } from 'express';
import * as SavingsService from './savings.service.js';
import {
  savingsQuerySchema,
  createSavingsGoalSchema,
  updateSavingsGoalSchema,
  createSavingsTransactionSchema,
} from './savings.schema.js';
import { idParamSchema } from '../../shared/schema/common.schema.js';
import { asyncHandler } from '../../shared/utils/async-handler.util.js';

export const getAllSavingsGoalsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const input = savingsQuerySchema.parse(req.query);
    const goals = await SavingsService.getAllSavingsGoals(
      req.user!.id,
      input,
    );

    return res.status(200).json({
      status: 'ok',
      message: 'Savings goals retrieved successfully.',
      data: goals,
    });
  },
);

export const getSavingsGoalHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const goal = await SavingsService.getSavingsGoalById(
      id,
      req.user!.id,
    );

    return res.status(200).json({
      status: 'ok',
      message: 'Savings goal retrieved successfully.',
      data: goal,
    });
  },
);

export const createSavingsGoalHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const input = createSavingsGoalSchema.parse(req.body);
    const goal = await SavingsService.createSavingsGoal(
      req.user!.id,
      input,
    );

    return res.status(201).json({
      status: 'ok',
      message: 'Savings goal created successfully.',
      data: goal,
    });
  },
);

export const updateSavingsGoalHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const input = updateSavingsGoalSchema.parse(req.body);
    const goal = await SavingsService.updateSavingsGoal(
      id,
      req.user!.id,
      input,
    );

    return res.status(200).json({
      status: 'ok',
      message: 'Savings goal updated successfully.',
      data: goal,
    });
  },
);

export const createSavingsTransactionHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const input = createSavingsTransactionSchema.parse(req.body);
    const transaction = await SavingsService.createSavingsTransaction(
      id,
      req.user!.id,
      input,
    );

    return res.status(201).json({
      status: 'ok',
      message: 'Savings transaction created successfully.',
      data: transaction,
    });
  },
);
