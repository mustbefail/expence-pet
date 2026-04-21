import { z } from 'zod';

export const aiCommentSchema = z.object({
  id: z.uuid(),
  content: z.string(),
  expenseId: z.uuid(),
  createdAt: z.date(),
});

export const aiObservationSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  tag: z.string(),
  summary: z.string(),
  weight: z.number(),
  lastTriggeredAt: z.date(),
  createdAt: z.date(),
});

export type AiComment = z.infer<typeof aiCommentSchema>;
export type AiObservation = z.infer<typeof aiObservationSchema>;
