import { z } from 'zod';

export const SAVINGS_TRANSACTION_TYPES = ['contribution', 'withdrawal'] as const;

export const savingsTransactionTypeSchema = z.enum(SAVINGS_TRANSACTION_TYPES, {
  message: 'Invalid savings transaction type.',
});

const amountSchema = z
  .string()
  .regex(/^(0|[1-9]\d{0,12})(\.\d{1,2})?$/, {
    message: 'Amount must be a valid decimal with up to two decimal places.',
  })
  .refine((value) => /[1-9]/.test(value), {
    message: 'Amount must be greater than zero.',
  });

export const createSavingsGoalSchema = z.object({
  spaceId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(100),
  targetAmount: amountSchema,
  targetDate: z.iso.date().nullable().optional(),
});

export const savingsQuerySchema = z.object({
  spaceId: z.coerce.number().int().positive(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(90).default(10),
});

export const updateSavingsGoalSchema = createSavingsGoalSchema
  .omit({ spaceId: true })
  .partial()
  .refine(
    (input) => Object.keys(input).length > 0,
    { message: 'Provide at least one field to update.' },
  );

export const createSavingsTransactionSchema = z.object({
  amount: amountSchema,
  type: savingsTransactionTypeSchema,
  date: z.iso.date().optional(),
  description: z.string().trim().nullable().optional(),
});

export type CreateSavingsGoalInput = z.infer<typeof createSavingsGoalSchema>;
export type UpdateSavingsGoalInput = z.infer<typeof updateSavingsGoalSchema>;
export type SavingsQueryParams = z.infer<typeof savingsQuerySchema>;
export type CreateSavingsTransactionInput = z.infer<
  typeof createSavingsTransactionSchema
>;
