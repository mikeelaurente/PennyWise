import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Kysely, PostgresDialect } from 'kysely';
import type { Database } from '../../../db/types/index.js';

const query = jest.fn<(...args: any[]) => Promise<any>>();
const db = new Kysely<Database>({ dialect: new PostgresDialect({ pool: {
  connect: async () => ({ query, release: jest.fn() }), end: async () => {},
} as any }) });
jest.unstable_mockModule('../../../db/index.js', () => ({ db }));
const repository = await import('../../../db/repositories/savings.js');
const service = await import('../../../modules/savings/savings.service.js');

beforeEach(() => {
  query.mockReset();
  query.mockImplementation(async (sql: string) => {
    if (sql.includes('coalesce(sum(')) return { rows: [{ balance: '100.10' }], rowCount: 1 };
    if (sql.startsWith('select')) return { rows: [{ id: 7, space_id: 4 }], rowCount: 1 };
    if (sql.startsWith('insert')) return { rows: [{ id: 8 }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  });
});

describe('savings repository and transaction boundary', () => {
  it('scopes progress by authorized goal and uses exact database arithmetic', async () => {
    await repository.getSavingsProgress(7, 2);
    const [sql, parameters] = query.mock.calls[0];
    expect(sql).toContain('coalesce(sum(case when "savings_goal_transactions"."type" =');
    expect(sql).toContain('"savings_goal_transactions"."amount" *');
    expect(sql).toContain('inner join "savings_goals" on "savings_goals"."id" = "savings_goal_transactions"."savings_goal_id"');
    expect(sql).toContain('inner join "space_members"');
    expect(sql).toContain('"savings_goals"."id" =');
    expect(sql).toContain('"space_members"."user_id" =');
    expect(parameters).toEqual(['contribution', '-1', '0.00', 7, 2]);
  });
  it('locks before checking balance and commits the withdrawal on the same connection', async () => {
    await service.createSavingsTransaction(7, 2, { type: 'withdrawal', amount: '100.10' });
    const statements = query.mock.calls.map(([sql]) => sql);
    expect(statements[0]).toBe('begin');
    expect(statements[1]).toContain('"space_id" in (select "space_id" from "space_members"');
    expect(statements[1]).toContain('for update');
    expect(statements[2]).toContain('coalesce(sum(');
    expect(statements[3]).toContain('insert into "savings_goal_transactions"');
    expect(statements[4]).toBe('commit');
  });
  it('rolls back overdraws without inserting', async () => {
    await expect(service.createSavingsTransaction(7, 2, { type: 'withdrawal', amount: '100.11' }))
      .rejects.toMatchObject({ statusCode: 409 });
    expect(query.mock.calls.some(([sql]) => sql.startsWith('insert'))).toBe(false);
    expect(query.mock.calls.at(-1)?.[0]).toBe('rollback');
  });
  it('rolls back failed writes', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.startsWith('insert')) throw new Error('write failed');
      return { rows: sql.startsWith('select') ? [{ id: 7 }] : [], rowCount: 1 };
    });
    await expect(service.createSavingsTransaction(7, 2, { type: 'contribution', amount: '1' })).rejects.toThrow('write failed');
    expect(query.mock.calls.at(-1)?.[0]).toBe('rollback');
  });
  it('authorizes updates in the write query', async () => {
    await repository.updateSavingsGoal(7, 2, { name: 'New' });
    expect(query.mock.calls[0][0]).toContain('"space_id" in (select "space_id" from "space_members" where "user_id" =');
  });
});
