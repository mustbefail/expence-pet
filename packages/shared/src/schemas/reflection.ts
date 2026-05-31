import { z } from 'zod';

export const expenseImpressionOptions = ['NEEDED', 'IMPULSE', 'REWARD', 'NEUTRAL'] as const;
export const adviceVerdictOptions = ['CAUTION', 'OK'] as const;
export const adviceOutcomeOptions = ['PENDING', 'BOUGHT', 'WITHHELD'] as const;
export const reflectionSentimentOptions = ['SATISFIED', 'NEUTRAL', 'REGRET'] as const;

export const expenseImpressionEnum = z.enum(expenseImpressionOptions);

export const createAdviceSchema = z.object({
  amount: z.number().positive('Amount must be positive').max(99999999.99, 'Amount too large'),
  categoryId: z.number(),
  description: z.string().max(200).optional(),
});

export const adviceOutcomeSchema = z.object({
  outcome: z.enum(['BOUGHT', 'WITHHELD']),
  linkedExpenseId: z.uuid().optional(),
});

export const purchaseAdviceSchema = z.object({
  id: z.uuid(),
  amount: z.coerce.string(),
  categoryId: z.number(),
  description: z.string().nullable(),
  adviceText: z.string(),
  verdict: z.enum(adviceVerdictOptions),
  outcome: z.enum(adviceOutcomeOptions),
  createdAt: z.date(),
  resolvedAt: z.date().nullable(),
});

export const reflectionAnswerSchema = z.object({
  sentiment: z.enum(reflectionSentimentOptions),
});

export const reflectionCheckSchema = z.object({
  id: z.uuid(),
  expenseId: z.uuid(),
  sentiment: z.enum(reflectionSentimentOptions).nullable(),
  dueAt: z.date(),
  answeredAt: z.date().nullable(),
});

export const pendingCheckSchema = z.object({
  id: z.uuid(),
  expenseId: z.uuid(),
  dueAt: z.date(),
  expense: z.object({
    id: z.string(),
    amount: z.coerce.string(),
    description: z.string().nullable(),
    date: z.date(),
    category: z.object({ id: z.number(), title: z.string() }),
  }),
});

export const adviceResponseSchema = z.object({
  id: z.uuid(),
  adviceText: z.string(),
  verdict: z.enum(adviceVerdictOptions),
});

export const adviceLogResponseSchema = z.object({
  advices: z.array(purchaseAdviceSchema),
  withheldTotal: z.coerce.string(),
});

export type AdviceResponse = z.infer<typeof adviceResponseSchema>;
export type AdviceLogResponse = z.infer<typeof adviceLogResponseSchema>;

export type ExpenseImpression = z.infer<typeof expenseImpressionEnum>;
export type AdviceVerdict = (typeof adviceVerdictOptions)[number];
export type AdviceOutcome = (typeof adviceOutcomeOptions)[number];
export type ReflectionSentiment = (typeof reflectionSentimentOptions)[number];
export type CreateAdviceInput = z.infer<typeof createAdviceSchema>;
export type AdviceOutcomeInput = z.infer<typeof adviceOutcomeSchema>;
export type PurchaseAdvice = z.infer<typeof purchaseAdviceSchema>;
export type ReflectionAnswerInput = z.infer<typeof reflectionAnswerSchema>;
export type ReflectionCheck = z.infer<typeof reflectionCheckSchema>;
export type PendingCheck = z.infer<typeof pendingCheckSchema>;
