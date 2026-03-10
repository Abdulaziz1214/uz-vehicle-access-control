import { z } from 'zod';

export const createBlockedPlateSchema = z.object({
  plate: z.string().min(1),
  source: z.enum(['manual', 'image']),
  originalInput: z.string().min(1)
});

export const checkPlateSchema = z.object({
  plate: z.string().min(1)
});
