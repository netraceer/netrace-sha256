import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '../../../.env');

dotenv.config({ path: rootEnvPath, quiet: true });

const DEFAULT_DEV_DB_URL = 'postgres://netrace:netrace@localhost:5433/netrace_dev';
const DEFAULT_TEST_DB_URL = 'postgres://netrace:netrace@localhost:5433/netrace_test';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    DATABASE_URL: z.string().min(1).optional(),
    TEST_DATABASE_URL: z.string().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' && !data.DATABASE_URL) {
      ctx.addIssue({
        code: 'custom',
        path: ['DATABASE_URL'],
        message: 'DATABASE_URL is required when NODE_ENV=production',
      });
    }
  });

const parsed = envSchema.parse(process.env);

export const env = {
  NODE_ENV: parsed.NODE_ENV,
  PORT: parsed.PORT,
  DATABASE_URL: parsed.DATABASE_URL ?? DEFAULT_DEV_DB_URL,
  TEST_DATABASE_URL: parsed.TEST_DATABASE_URL ?? DEFAULT_TEST_DB_URL,
} as const;

export function getActiveDatabaseUrl(): string {
  if (env.NODE_ENV === 'test') {
    if (env.TEST_DATABASE_URL === env.DATABASE_URL) {
      throw new Error('TEST_DATABASE_URL must be different from DATABASE_URL');
    }
    return env.TEST_DATABASE_URL;
  }
  return env.DATABASE_URL;
}
