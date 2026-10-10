import { db } from '../index.js';
import type { BudgetFilter, NewBudget, NewBudgetCategory } from '../types/budgets.js';

export const getAllBudgets = async (
  userId: number,
  spaceId: number,
  filter: BudgetFilter,
  limit: number,
  offset: number,
) => {
  let query = db.selectFrom('budgets')
    .innerJoin('space_members', 'space_members.space_id', 'budgets.space_id')
    .where('space_members.user_id', '=', userId)
    .where('budgets.space_id', '=', spaceId);

  if (filter.month !== undefined) query = query.where('budgets.month', '=', filter.month);
  if (filter.year !== undefined) query = query.where('budgets.year', '=', filter.year);

  const budgets = await query.selectAll('budgets')
    .orderBy('budgets.year', 'desc').orderBy('budgets.month', 'desc')
    .limit(limit).offset(offset).execute();
  const count = await query.select(({ fn }) => fn.count('budgets.id').as('total'))
    .executeTakeFirst();
  const total = Number(count?.total ?? 0);
  return { budgets, total, totalPage: Math.ceil(total / limit) };
};

export const getBudgetById = async (id: number, userId: number) => {
  return db.selectFrom('budgets')
    .innerJoin('space_members', 'space_members.space_id', 'budgets.space_id')
    .selectAll('budgets')
    .where('budgets.id', '=', id)
    .where('space_members.user_id', '=', userId)
    .executeTakeFirst();
};

export const checkExistingBudget = async (spaceId: number, month: number, year: number) => {
  return db.selectFrom('budgets').select('id')
    .where('space_id', '=', spaceId).where('month', '=', month).where('year', '=', year)
    .executeTakeFirst();
};

export const createBudget = async (
  budget: NewBudget,
  categories: Omit<NewBudgetCategory, 'budget_id'>[],
) => {
  return db.transaction().execute(async (transaction) => {
    const createdBudget = await transaction.insertInto('budgets').values(budget)
      .returningAll().executeTakeFirstOrThrow();
    const allocations = categories.length === 0 ? [] : await transaction
      .insertInto('budget_categories')
      .values(categories.map((category) => ({ ...category, budget_id: createdBudget.id })))
      .returningAll().execute();
    return { ...createdBudget, categories: allocations };
  });
};

export const updateBudget = async (
  id: number,
  userId: number,
  categories: Omit<NewBudgetCategory, 'budget_id'>[],
) => {
  return db.transaction().execute(async (transaction) => {
    // Serialize replacements so concurrent requests cannot mix category sets.
    const budget = await transaction.selectFrom('budgets').selectAll()
      .where('id', '=', id)
      .where('space_id', 'in', transaction.selectFrom('space_members')
        .select('space_id').where('user_id', '=', userId))
      .forUpdate().executeTakeFirst();
    if (!budget) return undefined;

    await transaction.deleteFrom('budget_categories').where('budget_id', '=', id).execute();
    const allocations = categories.length === 0 ? [] : await transaction
      .insertInto('budget_categories')
      .values(categories.map((category) => ({ ...category, budget_id: id })))
      .returningAll().execute();
    return { ...budget, categories: allocations };
  });
};

export const getBudgetProgress = async (id: number, userId: number) => {
  return db.selectFrom('budget_categories')
    .innerJoin('budgets', 'budgets.id', 'budget_categories.budget_id')
    .innerJoin('space_members', 'space_members.space_id', 'budgets.space_id')
    .innerJoin('categories', 'categories.id', 'budget_categories.category_id')
    .leftJoin('transactions', (join) => join
      .onRef('transactions.space_id', '=', 'budgets.space_id')
      .onRef('transactions.category_id', '=', 'budget_categories.category_id')
      .on('transactions.type', '=', 'expense')
      .on((eb) => eb('transactions.date', '>=', eb.fn<string>('make_date', [
        'budgets.year', 'budgets.month', eb.val(1),
      ])))
      .on((eb) => eb('transactions.date', '<', eb.fn<string>('make_date', [
        eb.case().when('budgets.month', '=', 12)
          .then(eb(eb.cast<number>('budgets.year', 'integer'), '+', eb.val(1)))
          .else(eb.ref('budgets.year')).end(),
        eb.case().when('budgets.month', '=', 12).then(1)
          .else(eb('budgets.month', '+', eb.val(1))).end(),
        eb.val(1),
      ]))))
    .select(['budget_categories.id', 'budget_categories.category_id',
      'categories.name', 'budget_categories.amount'])
    .select((eb) => [
      eb.fn.coalesce(eb.fn.sum<string>('transactions.amount'), eb.val('0.00')).as('spent'),
      eb('budget_categories.amount', '-',
        eb.fn.coalesce(eb.fn.sum<string>('transactions.amount'), eb.val('0.00'))).as('remaining'),
    ])
    .where('budgets.id', '=', id).where('space_members.user_id', '=', userId)
    .groupBy(['budget_categories.id', 'categories.name'])
    .orderBy('budget_categories.category_id', 'asc').execute();
};
