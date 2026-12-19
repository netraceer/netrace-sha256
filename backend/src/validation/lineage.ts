import { z } from 'zod';

const LOCAL_DEMO_PATH_RE = /^\/demos\/[a-z0-9-]+\.html$/;
const MAX_URL_LENGTH = 500;

export function isValidRepoUrl(value: string): boolean {
  if (value.startsWith('//')) {
    return false;
  }

  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.length > 0;
  } catch {
    return false;
  }
}

export function isValidDemoUrl(value: string): boolean {
  if (LOCAL_DEMO_PATH_RE.test(value)) {
    return true;
  }

  if (value.startsWith('//')) {
    return false;
  }

  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && url.hostname.length > 0) {
      return true;
    }
    if (
      url.protocol === 'http:' &&
      (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export const createLineageSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(120, 'Title must be at most 120 characters'),
  repoUrl: z
    .string({ error: 'Repository URL is required' })
    .trim()
    .max(MAX_URL_LENGTH, `Repository URL must be at most ${MAX_URL_LENGTH} characters`)
    .refine(isValidRepoUrl, 'Repository URL must be a valid http:// or https:// URL'),
  demoUrl: z
    .string({ error: 'Demo URL is required' })
    .trim()
    .max(MAX_URL_LENGTH, `Demo URL must be at most ${MAX_URL_LENGTH} characters`)
    .refine(isValidDemoUrl, 'Demo URL must use https://, localhost, or /demos/*.html'),
});

export type CreateLineageInput = z.infer<typeof createLineageSchema>;
