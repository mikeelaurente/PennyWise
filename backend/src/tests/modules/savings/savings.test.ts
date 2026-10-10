import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import { createSavingsGoalSchema, createSavingsTransactionSchema, updateSavingsGoalSchema, savingsQuerySchema } from '../../../modules/savings/savings.schema.js';
import { errorHandler } from '../../../shared/utils/error-handler.util.js';

const getSavingsGoalById = jest.fn<(...args: any[]) => Promise<any>>();
const getSavingsProgress = jest.fn<(...args: any[]) => Promise<any>>();
const getAllSavingsGoals = jest.fn<(...args: any[]) => Promise<any>>();
const createSavingsGoal = jest.fn<(...args: any[]) => Promise<any>>();
const updateSavingsGoal = jest.fn<(...args: any[]) => Promise<any>>();
const lockSavingsGoal = jest.fn<(...args: any[]) => Promise<any>>();
const createSavingsTransaction = jest.fn<(...args: any[]) => Promise<any>>();
const isSpaceMember = jest.fn<(...args: any[]) => Promise<any>>();
const transaction = {};
jest.unstable_mockModule('../../../db/index.js', () => ({
  db: { transaction: () => ({ execute: async (callback: any) => callback(transaction) }) },
}));
jest.unstable_mockModule('../../../db/repositories/savings.js', () => ({
  getSavingsGoalById, getSavingsProgress, getAllSavingsGoals, createSavingsGoal,
  updateSavingsGoal, lockSavingsGoal, createSavingsTransaction,
}));
jest.unstable_mockModule('../../../db/repositories/categories.js', () => ({ isSpaceMember }));
jest.unstable_mockModule('../../../shared/utils/jwt-helper.util.js', () => ({
  verifyToken: jest.fn<() => Promise<any>>().mockResolvedValue({ userId: 2 }),
}));
const service = await import('../../../modules/savings/savings.service.js');
const { default: routes } = await import('../../../modules/savings/savings.routes.js');
const app = express();
app.use(express.json());
app.use('/api/savings', routes);
app.use(errorHandler);
const goal = { id: 1, space_id: 4, name: 'Emergency fund', target_amount: '1000.00', target_date: null };
const input = { spaceId: 4, name: 'Emergency fund', targetAmount: '1000.00' };
beforeEach(() => {
  jest.clearAllMocks();
  isSpaceMember.mockResolvedValue(true);
  getSavingsGoalById.mockResolvedValue(goal);
  lockSavingsGoal.mockResolvedValue(goal);
  getSavingsProgress.mockResolvedValue({ balance: '100.10' });
  createSavingsGoal.mockResolvedValue(goal);
  updateSavingsGoal.mockResolvedValue(goal);
  createSavingsTransaction.mockResolvedValue({ id: 8, amount: '10.00', type: 'contribution' });
  getAllSavingsGoals.mockResolvedValue({ goals: [goal], total: 1, totalPage: 1 });
});

describe('savings validation', () => {
  it.each(['0', '0.00', '-1', '1.001', '10000000000000', '1e2', 'NaN', ''])('rejects amount %s', (amount) => {
    expect(createSavingsGoalSchema.safeParse({ ...input, targetAmount: amount }).success).toBe(false);
    expect(createSavingsTransactionSchema.safeParse({ type: 'contribution', amount }).success).toBe(false);
  });
  it('validates dates, names, updates, types and bounded pagination', () => {
    expect(createSavingsGoalSchema.safeParse({ ...input, name: ' ' }).success).toBe(false);
    expect(createSavingsGoalSchema.safeParse({ ...input, targetDate: '2026-02-30' }).success).toBe(false);
    expect(createSavingsGoalSchema.parse({ ...input, targetDate: null }).targetDate).toBeNull();
    expect(updateSavingsGoalSchema.safeParse({}).success).toBe(false);
    expect(updateSavingsGoalSchema.safeParse({ spaceId: 5 }).success).toBe(false);
    expect(createSavingsTransactionSchema.safeParse({ type: 'deposit', amount: '1.00' }).success).toBe(false);
    expect(createSavingsTransactionSchema.safeParse({ type: 'contribution', amount: 1 }).success).toBe(false);
    expect(savingsQuerySchema.safeParse({ spaceId: 4, limit: 91 }).success).toBe(false);
  });
});

describe('savings service', () => {
  it('maps goal fields and handles omitted or cleared target dates', async () => {
    await service.createSavingsGoal(2, input);
    expect(createSavingsGoal).toHaveBeenCalledWith({ space_id: 4, name: input.name, target_amount: '1000.00', target_date: null });
    await service.updateSavingsGoal(1, 2, { targetDate: null });
    expect(updateSavingsGoal).toHaveBeenCalledWith(1, 2, { target_date: null });
  });
  it('rejects nonmembers before listing or creating', async () => {
    isSpaceMember.mockResolvedValue(false);
    await expect(service.createSavingsGoal(2, input)).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.getAllSavingsGoals(2, { spaceId: 4, page: 1, limit: 10 })).rejects.toMatchObject({ statusCode: 404 });
    expect(createSavingsGoal).not.toHaveBeenCalled();
    expect(getAllSavingsGoals).not.toHaveBeenCalled();
  });
  it('returns derived progress and passes pagination', async () => {
    expect(await service.getSavingsGoalById(1, 2)).toEqual({ ...goal, balance: '100.10' });
    await service.getAllSavingsGoals(2, { spaceId: 4, page: 3, limit: 10 });
    expect(getAllSavingsGoals).toHaveBeenCalledWith(2, 4, 10, 20);
  });
  it('rejects inaccessible goals without reading progress or adding transactions', async () => {
    getSavingsGoalById.mockResolvedValue(undefined);
    updateSavingsGoal.mockResolvedValue(undefined);
    lockSavingsGoal.mockResolvedValue(undefined);
    await expect(service.getSavingsGoalById(1, 2)).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.updateSavingsGoal(1, 2, { name: 'New' })).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.createSavingsTransaction(1, 2, { type: 'withdrawal', amount: '1' })).rejects.toMatchObject({ statusCode: 404 });
    expect(getSavingsProgress).not.toHaveBeenCalled();
    expect(createSavingsTransaction).not.toHaveBeenCalled();
  });
  it('rejects overdraws and allows exact balance withdrawals without floating point comparisons', async () => {
    await expect(service.createSavingsTransaction(1, 2, { type: 'withdrawal', amount: '100.11' })).rejects.toMatchObject({ statusCode: 409 });
    expect(createSavingsTransaction).not.toHaveBeenCalled();
    await service.createSavingsTransaction(1, 2, { type: 'withdrawal', amount: '100.10' });
    expect(getSavingsProgress).toHaveBeenCalledWith(1, 2, transaction);
    expect(createSavingsTransaction).toHaveBeenCalledWith({ savings_goal_id: 1, type: 'withdrawal', amount: '100.10', description: null }, transaction);
    expect(lockSavingsGoal.mock.invocationCallOrder[1]).toBeLessThan(createSavingsTransaction.mock.invocationCallOrder[0]);
  });
  it('locks contributions and preserves date and description', async () => {
    await service.createSavingsTransaction(1, 2, { type: 'contribution', amount: '0.01', date: '2026-10-10', description: 'Saved' });
    expect(lockSavingsGoal).toHaveBeenCalledWith(1, 2, transaction);
    expect(createSavingsTransaction).toHaveBeenCalledWith({ savings_goal_id: 1, type: 'contribution', amount: '0.01', date: '2026-10-10', description: 'Saved' }, transaction);
  });
  it('propagates unexpected database errors', async () => {
    createSavingsTransaction.mockRejectedValueOnce(new Error('database unavailable'));
    await expect(service.createSavingsTransaction(1, 2, { type: 'contribution', amount: '1' })).rejects.toThrow('database unavailable');
  });
});

describe('savings routes', () => {
  const auth = 'Bearer test';
  it('requires authentication on every endpoint', async () => {
    expect((await request(app).post('/api/savings').send(input)).status).toBe(401);
    expect((await request(app).get('/api/savings?spaceId=4')).status).toBe(401);
    expect((await request(app).get('/api/savings/1')).status).toBe(401);
    expect((await request(app).patch('/api/savings/1').send({ name: 'New' })).status).toBe(401);
    expect((await request(app).post('/api/savings/1/transactions').send({ type: 'contribution', amount: '10.00' })).status).toBe(401);
  });
  it('uses existing status codes and response envelope', async () => {
    expect((await request(app).post('/api/savings').set('Authorization', auth).send(input)).status).toBe(201);
    expect((await request(app).get('/api/savings?spaceId=4').set('Authorization', auth)).status).toBe(200);
    const response = await request(app).get('/api/savings/1').set('Authorization', auth);
    expect(response.body).toMatchObject({ status: 'ok', data: { ...goal, balance: '100.10' } });
    expect((await request(app).patch('/api/savings/1').set('Authorization', auth).send({ name: 'New' })).status).toBe(200);
    expect((await request(app).post('/api/savings/1/transactions').set('Authorization', auth).send({ type: 'contribution', amount: '10.00' })).status).toBe(201);
  });
  it('rejects invalid bodies, queries and IDs and returns withdrawal conflicts', async () => {
    expect((await request(app).post('/api/savings').set('Authorization', auth).send({})).status).toBe(400);
    expect((await request(app).get('/api/savings').set('Authorization', auth)).status).toBe(400);
    expect((await request(app).get('/api/savings/nope').set('Authorization', auth)).status).toBe(400);
    expect((await request(app).patch('/api/savings/1').set('Authorization', auth).send({})).status).toBe(400);
    expect((await request(app).post('/api/savings/1/transactions').set('Authorization', auth).send({ type: 'withdrawal', amount: '101' })).status).toBe(409);
  });
});
