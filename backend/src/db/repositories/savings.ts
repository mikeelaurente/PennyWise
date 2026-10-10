import type { Transaction } from 'kysely';
import { db } from '../index.js';
import type { Database } from '../types/index.js';
import type {
  NewSavingsGoal,
  NewSavingsGoalTransaction,
  SavingsGoalUpdate,
} from '../types/savings.js';

export const getAllSavingsGoals = async (
  userId: number,
  spaceId: number,
  limit: number,
  offset: number,
) => {
  const query = db
    .selectFrom('savings_goals')
    .innerJoin('space_members', 'space_members.space_id', 'savings_goals.space_id')
    .selectAll('savings_goals')
    .where('space_members.user_id', '=', userId)
    .where('savings_goals.space_id', '=', spaceId);

  const countQuery = db
    .selectFrom('savings_goals')
    .innerJoin('space_members', 'space_members.space_id', 'savings_goals.space_id')
    .select(({ fn }) => fn.count('savings_goals.id').as('total'))
    .where('space_members.user_id', '=', userId)
    .where('savings_goals.space_id', '=', spaceId);

  const goals = await query
    .orderBy('savings_goals.created_at', 'desc')
    .orderBy('savings_goals.id', 'desc')
    .limit(limit)
    .offset(offset)
    .execute();
  const countResult = await countQuery.executeTakeFirst();
  const total = Number(countResult?.total ?? 0);

  return {
    goals,
    total,
    totalPage: Math.ceil(total / limit),
  };
};

export const getSavingsGoalById = async (id: number, userId: number) => {
  return db
    .selectFrom('savings_goals')
    .innerJoin('space_members', 'space_members.space_id', 'savings_goals.space_id')
    .selectAll('savings_goals')
    .where('savings_goals.id', '=', id)
    .where('space_members.user_id', '=', userId)
    .executeTakeFirst();
};

export const lockSavingsGoal = async (
  id: number,
  userId: number,
  transaction: Transaction<Database>,
) => {
  return transaction
    .selectFrom('savings_goals')
    .selectAll()
    .where('id', '=', id)
    .where('space_id', 'in', transaction
      .selectFrom('space_members')
      .select('space_id')
      .where('user_id', '=', userId))
    .forUpdate()
    .executeTakeFirst();
};

export const createSavingsGoal = async (goal: NewSavingsGoal) => {
  return db
    .insertInto('savings_goals')
    .values(goal)
    .returningAll()
    .executeTakeFirstOrThrow();
};

export const updateSavingsGoal = async (
  id: number,
  userId: number,
  data: SavingsGoalUpdate,
) => {
  return db
    .updateTable('savings_goals')
    .set(data)
    .where('id', '=', id)
    .where('space_id', 'in', db
      .selectFrom('space_members')
      .select('space_id')
      .where('user_id', '=', userId))
    .returningAll()
    .executeTakeFirst();
};

export const getSavingsProgress = async (
  id: number,
  userId: number,
  transaction?: Transaction<Database>,
) => {
  const database = transaction ?? db;

  return database
    .selectFrom('savings_goal_transactions')
    .innerJoin('savings_goals', 'savings_goals.id', 'savings_goal_transactions.savings_goal_id')
    .innerJoin('space_members', 'space_members.space_id', 'savings_goals.space_id')
    .select((eb) => [
      eb.fn.coalesce(
        eb.fn.sum<string>(eb.case()
          .when('savings_goal_transactions.type', '=', 'contribution')
          .then(eb.ref('savings_goal_transactions.amount'))
          .else(eb('savings_goal_transactions.amount', '*', eb.val('-1')))
          .end()),
        eb.val('0.00'),
      ).as('balance'),
    ])
    .where('savings_goals.id', '=', id)
    .where('space_members.user_id', '=', userId)
    .executeTakeFirstOrThrow();
};

export const createSavingsTransaction = async (
  data: NewSavingsGoalTransaction,
  transaction: Transaction<Database>,
) => {
  return transaction
    .insertInto('savings_goal_transactions')
    .values(data)
    .returningAll()
    .executeTakeFirstOrThrow();
};
