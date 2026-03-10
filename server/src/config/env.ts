import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFilePath);
const envCandidates = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../.env'),
  path.resolve(currentDir, '../../../.env'),
  path.resolve(currentDir, '../../../../.env')
];

dotenv.config({
  path: envCandidates.find((candidate) => fs.existsSync(candidate))
});

const envSchema = z.object({
  PORT: z.coerce.number().optional(),
  SERVER_PORT: z.coerce.number().optional(),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_PATH: z.string().default('./server/data/access-control.sqlite'),
  ADMIN_PASSWORD: z.string().min(4),
  SEED_BLOCKED_PLATES: z
    .string()
    .optional()
    .transform((value) => value === 'true')
});

const parsedEnv = envSchema.parse(process.env);

export const env = {
  ...parsedEnv,
  SERVER_PORT: parsedEnv.PORT ?? parsedEnv.SERVER_PORT ?? 4000
};
