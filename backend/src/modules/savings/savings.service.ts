import * as SavingsRepository from '../../db/repositories/savings.js';
import * as CategoryRepository from '../../db/repositories/categories.js';
import { db } from '../../db/index.js';
import { AppError } from '../../shared/utils/app-error.util.js';
import type {
  CreateSavingsGoalInput,
  CreateSavingsTransactionInput,
  SavingsQueryParams,
  UpdateSavingsGoalInput,
} from './savings.schema.js';

const toCents = (amount: string) => {
  const [whole, fraction = ''] = amount.split('.');

  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
};

export const getAllSavingsGoals = async (
  userId: number,
  { spaceId, page, limit }: SavingsQueryParams,
) => {
  const isMember = await CategoryRepository.isSpaceMember(userId, spaceId);

  if (!isMember) {
    throw new AppError(404, 'Space not found.');
  }

  const offset = limit * (page - 1);

  return SavingsRepository.getAllSavingsGoals(
    userId,
    spaceId,
    limit,
    offset,
  );
};

export const getSavingsGoalById = async (id: number, userId: number) => {
  const goal = await SavingsRepository.getSavingsGoalById(id, userId);

  if (!goal) {
    throw new AppError(404, 'Savings goal not found.');
  }

  const progress = await SavingsRepository.getSavingsProgress(id, userId);

  return { ...goal, ...progress };
};

export const createSavingsGoal = async (
  userId: number,
  input: CreateSavingsGoalInput,
) => {
  const isMember = await CategoryRepository.isSpaceMember(
    userId,
    input.spaceId,
  );

  if (!isMember) {
    throw new AppError(404, 'Space not found.');
  }

  return SavingsRepository.createSavingsGoal({
    space_id: input.spaceId,
    name: input.name,
    target_amount: input.targetAmount,
    target_date: input.targetDate ?? null,
  });
};

export const updateSavingsGoal = async (
  id: number,
  userId: number,
  input: UpdateSavingsGoalInput,
) => {
  const goal = await SavingsRepository.getSavingsGoalById(id, userId);

  if (!goal) {
    throw new AppError(404, 'Savings goal not found.');
  }

  const updatedGoal = await SavingsRepository.updateSavingsGoal(
    id,
    userId,
    {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.targetAmount !== undefined && { target_amount: input.targetAmount }),
      ...(input.targetDate !== undefined && { target_date: input.targetDate }),
    },
  );

  if (!updatedGoal) {
    throw new AppError(404, 'Savings goal not found.');
  }

  return updatedGoal;
};

export const createSavingsTransaction = async (
  id: number,
  userId: number,
  input: CreateSavingsTransactionInput,
) => {
  return db.transaction().execute(async (transaction) => {
    // Serialize contributions and withdrawals before checking the balance.
    const goal = await SavingsRepository.lockSavingsGoal(
      id,
      userId,
      transaction,
    );

    if (!goal) {
      throw new AppError(404, 'Savings goal not found.');
    }

    if (input.type === 'withdrawal') {
      const { balance } = await SavingsRepository.getSavingsProgress(
        id,
        userId,
        transaction,
      );

      if (toCents(input.amount) > toCents(balance)) {
        throw new AppError(409, 'Withdrawal exceeds the savings goal balance.');
      }
    }

    return SavingsRepository.createSavingsTransaction(
      {
        savings_goal_id: id,
        amount: input.amount,
        type: input.type,
        ...(input.date !== undefined && { date: input.date }),
        description: input.description ?? null,
      },
      transaction,
    );
  });
};
