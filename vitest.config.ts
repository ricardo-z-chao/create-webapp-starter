import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@asset': '/asset',
    },
  },
  test: {
    include: ['__tests__/**/*.spec.ts'],
  },
});
