import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Dummy values: the database is replaced by a fake in these tests
    env: {
      JWT_SECRET: 'test-only-secret',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    },
  },
});
