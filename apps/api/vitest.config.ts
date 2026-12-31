import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
    // Run tests in sequence across all files
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
