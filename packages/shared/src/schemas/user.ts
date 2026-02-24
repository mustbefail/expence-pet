import { z } from 'zod';

export const genderOptions = ['MALE', 'FEMALE', 'ANY'] as const;

export const userSafeSchema = z.object({
  id: z.uuid(),
  name: z.string().max(100),
  email: z.string().max(254),
  currency: z.string().max(10),
  dob: z.date().nullable(),
  gender: z.enum(genderOptions).nullable(),
});

export const userSchema = z.object({
  name: z.string(),
  email: z.email(),
  currency: z.string(),
  dob: z.string().regex(/^\d{2}-\d{2}-\d{4}$/),
  gender: z.enum(genderOptions),
});

export const userUpdateSchema = userSchema.partial();

export type UserSafe = z.infer<typeof userSafeSchema>;
export type User = z.infer<typeof userSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
