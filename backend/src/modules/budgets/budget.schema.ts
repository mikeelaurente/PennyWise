import { z } from 'zod';

const monthSchema = z.coerce.number().int().min(1).max(12);
const yearSchema = z.coerce.number().int().min(2000).max(32767);

const budgetCategoriesSchema = z.array(z.object({
  categoryId: z.coerce.number().int().positive(),
  amount: z.string()
    .regex(/^(0|[1-9]\d{0,12})(\.\d{1,2})?$/, {
      message: 'Amount must be a valid decimal with up to two decimal places.',
    })
    .refine((value) => /[1-9]/.test(value), {
      message: 'Amount must be greater than zero.',
    }),
})).refine(
  (categories) => new Set(categories.map((category) => category.categoryId)).size === categories.length,
  { message: 'A category may appear only once in a budget.' },
);

export const createBudgetSchema = z.object({
  spaceId: z.coerce.number().int().positive(),
  month: monthSchema,
  year: yearSchema,
  categories: budgetCategoriesSchema.default([]),
});

export const updateBudgetSchema = z.object({
  categories: budgetCategoriesSchema,
});

export const budgetQuerySchema = z.object({
  spaceId: z.coerce.number().int().positive(),
  month: monthSchema.optional(),
  year: yearSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(90).default(10),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
export type BudgetQueryParams = z.infer<typeof budgetQuerySchema>;
