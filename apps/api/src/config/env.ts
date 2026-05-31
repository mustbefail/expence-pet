import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().startsWith('postgresql://'),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().default('http://expense-pet.localhost,http://localhost:3001'),
  DEEPSEEK_API_KEY: z.string().min(1),
  DEEPSEEK_MODEL: z.string().default('deepseek-v4-flash'),
  DEEPSEEK_ADVISOR_MODEL: z.string().default('deepseek-v4-pro'),
  DEEPSEEK_BASE_URL: z.string().url().default('https://api.deepseek.com'),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
