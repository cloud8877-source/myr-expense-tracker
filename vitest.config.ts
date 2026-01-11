import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  test: {
    /* Test environments */
    environment: 'jsdom',

    /* Include patterns */
    include: [
      'tests/unit/**/*.test.{ts,tsx}',
      'tests/integration/**/*.test.{ts,tsx}',
    ],

    /* Exclude E2E tests (handled by Playwright) */
    exclude: [
      'tests/e2e/**/*',
      'node_modules/**/*',
    ],

    /* Setup files */
    setupFiles: ['./tests/setup.ts'],

    /* Coverage configuration */
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/types.ts',
        'src/components/ui/**/*', // shadcn components
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80,
      },
    },

    /* Global test utilities */
    globals: true,
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
