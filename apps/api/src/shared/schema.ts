import { z } from 'zod';

export const paramsSchema = z.object({
  id: z.uuid(),
});

export type Params = z.infer<typeof paramsSchema>;
