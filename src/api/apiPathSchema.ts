import { z } from 'zod';

export const apiPathSchema = z
  .string()
  .startsWith('/api/', { error: 'Must be a relative path starting with /api/' })
  .refine((path) => !path.split('/').includes('..'), { error: 'Must not contain ".." segments' });
