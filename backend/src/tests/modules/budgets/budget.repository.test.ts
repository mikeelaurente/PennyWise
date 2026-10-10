import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Kysely, PostgresDialect } from 'kysely';
import type { Database } from '../../../db/types/index.js';

const query = jest.fn<(...args: any[]) => Promise<any>>();
const release = jest.fn();
const db = new Kysely<Database>({
  dialect: new PostgresDialect({
    pool: {
      connect: async () => ({ query, release }),
      end: async () => {},
    } as any,
  }),
});
jest.unstable_mockModule('../../../db/index.js', () => ({ db }));
const repository = await import('../../../db/repositories/budgets.js');

beforeEach(() => {
  jest.clearAllMocks();
  query.mockReset();
  query.mockResolvedValue({ rows: [], rowCount: 0 });
});

describe('budget repository', () => {
  it('scopes progress by membership, space, category, expense type and calendar month', async () => {
    await repository.getBudgetProgress(7, 2);
    const [sql, parameters] = query.mock.calls[0];
    expect(sql).toContain('left join "transactions"');
    expect(sql).toContain('"transactions"."space_id" = "budgets"."space_id"');
    expect(sql).toContain('"transactions"."category_id" = "budget_categories"."category_id"');
    expect(sql).toContain('"transactions"."type" = $3');
    expect(sql).toContain('"transactions"."date" >= make_date("budgets"."year", "budgets"."month"');
    expect(sql).toContain('"transactions"."date" < make_date(case when "budgets"."month"');
    expect(sql).toContain('then cast("budgets"."year" as integer) +');
    expect(sql).toContain('"space_members"."user_id" =');
    expect(sql).toContain('coalesce(sum("transactions"."amount")');
    expect(sql).toContain('"budget_categories"."amount" - coalesce');
    expect(parameters.slice(0, 3)).toEqual(['0.00', '0.00', 'expense']);
    expect(parameters.slice(-2)).toEqual([7, 2]);
  });

  it('rolls back the budget when allocation creation fails', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.startsWith('insert into "budgets"')) return { rows: [{ id: 7 }], rowCount: 1 };
      if (sql.startsWith('insert into "budget_categories"')) throw new Error('allocation failed');
      return { rows: [], rowCount: 0 };
    });
    await expect(repository.createBudget({ space_id: 4, month: 12, year: 2026 }, [
      { category_id: 5, amount: '100.10' },
    ])).rejects.toThrow('allocation failed');
    expect(query.mock.calls.map(([sql]) => sql)).toEqual([
      'begin', expect.stringContaining('insert into "budgets"'),
      expect.stringContaining('insert into "budget_categories"'), 'rollback',
    ]);
  });

  it('locks and authorizes replacements and rolls back failed allocations', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.startsWith('select')) return { rows: [{ id: 7, space_id: 4 }], rowCount: 1 };
      if (sql.startsWith('insert')) throw new Error('allocation failed');
      return { rows: [], rowCount: 0 };
    });
    await expect(repository.updateBudget(7, 2, [{ category_id: 5, amount: '100.10' }]))
      .rejects.toThrow('allocation failed');
    const statements = query.mock.calls.map(([sql]) => sql);
    expect(statements[1]).toContain('"space_id" in (select "space_id" from "space_members" where "user_id" =');
    expect(statements[1]).toContain('for update');
    expect(statements[2]).toContain('delete from "budget_categories"');
    expect(statements.at(-1)).toBe('rollback');
  });

  it('does not delete allocations for an inaccessible budget', async () => {
    expect(await repository.updateBudget(7, 2, [])).toBeUndefined();
    expect(query.mock.calls.some(([sql]) => sql.startsWith('delete'))).toBe(false);
  });

  it('commits a budget without allocations', async () => {
    query.mockImplementation(async (sql: string) => ({
      rows: sql.startsWith('insert') ? [{ id: 7, space_id: 4, month: 12, year: 2026 }] : [],
      rowCount: sql.startsWith('insert') ? 1 : 0,
    }));
    expect(await repository.createBudget({ space_id: 4, month: 12, year: 2026 }, []))
      .toMatchObject({ id: 7, categories: [] });
    expect(query.mock.calls.at(-1)?.[0]).toBe('commit');
  });
});
