import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { installMockServer } from '@/mock-server/install';
import { resetDb } from '@/mock-server/db';

installMockServer({ latencyMs: 0 });

beforeEach(() => {
  resetDb();
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
