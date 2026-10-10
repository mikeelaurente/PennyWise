import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import { createBudgetSchema, updateBudgetSchema, budgetQuerySchema } from '../../../modules/budgets/budget.schema.js';
import { errorHandler } from '../../../shared/utils/error-handler.util.js';

const getBudgetById = jest.fn<(...args: any[]) => Promise<any>>();
const getBudgetProgress = jest.fn<(...args: any[]) => Promise<any>>();
const getAllBudgets = jest.fn<(...args: any[]) => Promise<any>>();
const checkExistingBudget = jest.fn<(...args: any[]) => Promise<any>>();
const createBudget = jest.fn<(...args: any[]) => Promise<any>>();
const updateBudget = jest.fn<(...args: any[]) => Promise<any>>();
const isSpaceMember = jest.fn<(...args: any[]) => Promise<any>>();
const getCategoryById = jest.fn<(...args: any[]) => Promise<any>>();

jest.unstable_mockModule('../../../db/repositories/budgets.js', () => ({
  getBudgetById, getBudgetProgress, getAllBudgets, checkExistingBudget, createBudget, updateBudget,
}));
jest.unstable_mockModule('../../../db/repositories/categories.js', () => ({ isSpaceMember, getCategoryById }));
jest.unstable_mockModule('../../../shared/utils/jwt-helper.util.js', () => ({
  verifyToken: jest.fn<() => Promise<any>>().mockResolvedValue({ userId: 2 }),
}));

const service = await import('../../../modules/budgets/budget.service.js');
const { default: routes } = await import('../../../modules/budgets/budget.routes.js');
const app = express();
app.use(express.json());
app.use('/api/budgets', routes);
app.use(errorHandler);

const input = { spaceId: 4, month: 12, year: 2026, categories: [{ categoryId: 5, amount: '100.10' }] };
const budget = { id: 1, space_id: 4, month: 12, year: 2026 };
const progress = [{ category_id: 5, amount: '100.10', spent: '120.20', remaining: '-20.10' }];

beforeEach(() => {
  jest.clearAllMocks();
  checkExistingBudget.mockResolvedValue(undefined);
  isSpaceMember.mockResolvedValue(true);
  getCategoryById.mockResolvedValue({ id: 5, space_id: '4' });
  getBudgetById.mockResolvedValue(budget);
  getBudgetProgress.mockResolvedValue(progress);
  createBudget.mockResolvedValue(budget);
  updateBudget.mockResolvedValue(budget);
  getAllBudgets.mockResolvedValue({ budgets: [budget], total: 1, totalPage: 1 });
});

describe('budget validation', () => {
  it.each(['0', '0.00', '-1', '1.001', '10000000000000', '1e2', 'NaN', ''])('rejects amount %s', (amount) => {
    expect(createBudgetSchema.safeParse({ ...input, categories: [{ categoryId: 5, amount }] }).success).toBe(false);
  });
  it.each([{ month: 0 }, { month: 13 }, { month: 1.5 }, { year: 1999 }, { year: 32768 }, { spaceId: 0 }])('rejects invalid period or space %j', (change) => {
    expect(createBudgetSchema.safeParse({ ...input, ...change }).success).toBe(false);
  });
  it('rejects duplicate categories and nonstring amounts', () => {
    expect(createBudgetSchema.safeParse({ ...input, categories: [input.categories[0], input.categories[0]] }).success).toBe(false);
    expect(createBudgetSchema.safeParse({ ...input, categories: [{ categoryId: 5, amount: 10 }] }).success).toBe(false);
  });
  it('supports empty allocations, exact maximum money, and bounded pagination', () => {
    expect(createBudgetSchema.parse({ spaceId: 4, month: 1, year: 2000 }).categories).toEqual([]);
    expect(updateBudgetSchema.parse({ categories: [] }).categories).toEqual([]);
    expect(updateBudgetSchema.safeParse({}).success).toBe(false);
    expect(createBudgetSchema.parse({ ...input, categories: [{ categoryId: 5, amount: '9999999999999.99' }] }).categories[0].amount).toBe('9999999999999.99');
    expect(budgetQuerySchema.safeParse({ spaceId: 4, limit: 91 }).success).toBe(false);
    expect(budgetQuerySchema.safeParse({}).success).toBe(false);
  });
});

describe('budget service', () => {
  it('creates monthly budgets with exact category amounts', async () => {
    await service.createBudget(2, input);
    expect(createBudget).toHaveBeenCalledWith({ space_id: 4, month: 12, year: 2026 }, [{ category_id: 5, amount: '100.10' }]);
  });
  it('rejects nonmembers before reading or creating space data', async () => {
    isSpaceMember.mockResolvedValue(false);
    await expect(service.createBudget(2, input)).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.getAllBudgets(2, { spaceId: 4, page: 1, limit: 10 })).rejects.toMatchObject({ statusCode: 404 });
    expect(createBudget).not.toHaveBeenCalled();
    expect(getAllBudgets).not.toHaveBeenCalled();
  });
  it.each([undefined, { space_id: 9 }])('rejects missing or unrelated categories for create and update', async (category) => {
    getCategoryById.mockResolvedValue(category);
    await expect(service.createBudget(2, input)).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.updateBudget(1, 2, { categories: input.categories })).rejects.toMatchObject({ statusCode: 404 });
    expect(createBudget).not.toHaveBeenCalled();
    expect(updateBudget).not.toHaveBeenCalled();
  });
  it('rejects duplicate budgets, including concurrent inserts', async () => {
    checkExistingBudget.mockResolvedValueOnce({ id: 1 });
    await expect(service.createBudget(2, input)).rejects.toMatchObject({ statusCode: 409 });
    createBudget.mockRejectedValueOnce({ code: '23505', constraint: 'unique_space_budget' });
    await expect(service.createBudget(2, input)).rejects.toMatchObject({ statusCode: 409 });
  });
  it('propagates unexpected database failures', async () => {
    createBudget.mockRejectedValueOnce(new Error('database unavailable'));
    await expect(service.createBudget(2, input)).rejects.toThrow('database unavailable');
  });
  it('returns progress with negative remaining amounts intact', async () => {
    expect(await service.getBudgetById(1, 2)).toEqual({ ...budget, categories: progress });
    expect(getBudgetProgress).toHaveBeenCalledWith(1, 2);
  });
  it('rejects inaccessible budgets before reading progress or changing limits', async () => {
    getBudgetById.mockResolvedValue(undefined);
    await expect(service.getBudgetById(1, 2)).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.updateBudget(1, 2, { categories: [] })).rejects.toMatchObject({ statusCode: 404 });
    expect(getBudgetProgress).not.toHaveBeenCalled();
    expect(updateBudget).not.toHaveBeenCalled();
  });
  it('replaces or clears allocations and checks affected records', async () => {
    await service.updateBudget(1, 2, { categories: [] });
    expect(updateBudget).toHaveBeenCalledWith(1, 2, []);
    updateBudget.mockResolvedValueOnce(undefined);
    await expect(service.updateBudget(1, 2, { categories: [] })).rejects.toMatchObject({ statusCode: 404 });
  });
  it('passes filters and pagination to the repository', async () => {
    await service.getAllBudgets(2, { spaceId: 4, month: 12, year: 2026, page: 3, limit: 10 });
    expect(getAllBudgets).toHaveBeenCalledWith(2, 4, { month: 12, year: 2026 }, 10, 20);
  });
});

describe('budget routes', () => {
  it('requires authentication on all endpoints', async () => {
    expect((await request(app).post('/api/budgets').send(input)).status).toBe(401);
    expect((await request(app).get('/api/budgets?spaceId=4')).status).toBe(401);
    expect((await request(app).get('/api/budgets/1')).status).toBe(401);
    expect((await request(app).patch('/api/budgets/1').send({ categories: [] })).status).toBe(401);
  });
  it('uses the existing response envelope and status codes', async () => {
    const auth = 'Bearer test';
    expect((await request(app).post('/api/budgets').set('Authorization', auth).send(input)).status).toBe(201);
    const response = await request(app).get('/api/budgets/1').set('Authorization', auth);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: 'ok', data: { ...budget, categories: progress } });
    expect((await request(app).get('/api/budgets?spaceId=4').set('Authorization', auth)).status).toBe(200);
    expect((await request(app).patch('/api/budgets/1').set('Authorization', auth).send({ categories: [] })).status).toBe(200);
  });
  it('validates request bodies, path parameters and queries', async () => {
    const auth = 'Bearer test';
    expect((await request(app).post('/api/budgets').set('Authorization', auth).send({ ...input, month: 13 })).status).toBe(400);
    expect((await request(app).get('/api/budgets/invalid').set('Authorization', auth)).status).toBe(400);
    expect((await request(app).get('/api/budgets').set('Authorization', auth)).status).toBe(400);
    expect((await request(app).patch('/api/budgets/1').set('Authorization', auth).send({})).status).toBe(400);
  });
});
