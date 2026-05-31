import { z } from 'zod';

export const genderOptions = ['MALE', 'FEMALE', 'ANY'] as const;
export const aiPersonalityOptions = [
  'SARCASTIC',
  'FRIENDLY',
  'STRICT',
  'NEUTRAL',
  'BITTER',
  'UNHINGED',
] as const;
export const agentGenderOptions = ['MALE', 'FEMALE', 'NON_BINARY'] as const;
export const agentOutfitOptions = [
  'DEFAULT',
  'CASUAL',
  'FORMAL',
  'SPORTY',
  'FUTURISTIC',
  'VINTAGE',
] as const;

export const agentBackgroundOptions = [
  'MEADOW',
  'CITY_NIGHT',
  'SPACE',
  'COZY_ROOM',
  'BEACH',
] as const;

export const agentSoundOptions = ['CLASSIC', 'LOFI', 'NATURE', 'RETRO'] as const;

export const userSafeSchema = z.object({
  id: z.uuid(),
  name: z.string().max(100),
  email: z.string().max(254),
  currency: z.string().max(10),
  dob: z.date().nullable(),
  gender: z.enum(genderOptions).nullable(),
  points: z.number().int().nonnegative(),
});

export const agentSchema = z.object({
  aiPersonality: z.enum(aiPersonalityOptions),
  agentName: z.string().max(50).nullable(),
  agentGender: z.enum(agentGenderOptions),
  agentOutfit: z.enum(agentOutfitOptions),
  agentBackground: z.enum(agentBackgroundOptions).nullable(),
  agentSound: z.enum(agentSoundOptions).nullable(),
});

export const updateAgentSchema = z.object({
  aiPersonality: z.enum(aiPersonalityOptions).optional(),
  agentName: z.string().max(50).nullable().optional(),
  agentGender: z.enum(agentGenderOptions).optional(),
  agentOutfit: z.enum(agentOutfitOptions).optional(),
});

export const userSchema = z.object({
  name: z.string().max(100),
  email: z.email().max(254),
  currency: z.string().max(10),
  dob: z.string().regex(/^\d{2}-\d{2}-\d{4}$/),
  gender: z.enum(genderOptions),
});

export const userUpdateSchema = userSchema.partial();

export type User = z.infer<typeof userSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
export type AgentConfig = z.infer<typeof agentSchema>;
export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;
