import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Test Configuration
 *
 * Supports three environments:
 * - local: Development server (http://localhost:3000)
 * - staging: Staging deployment
 * - production: Production deployment (smoke tests only)
 *
 * Usage:
 *   pnpm test:e2e              # Run against local
 *   pnpm test:e2e:staging      # Run against staging
 *   pnpm test:e2e:prod         # Run smoke tests on production
 */

const environments = {
  local: 'http://localhost:3000',
  staging: process.env.STAGING_URL || 'https://expenses-staging.example.com',
  production: process.env.PRODUCTION_URL || 'https://expenses.example.com',
};

const env = (process.env.TEST_ENV as keyof typeof environments) || 'local';
const baseURL = environments[env];

export default defineConfig({
  testDir: './tests/e2e',

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  /* Opt out of parallel tests on CI */
  workers: process.env.CI ? 1 : undefined,

  /* Reporter to use */
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['list'], ['github']]
    : [['html', { open: 'never' }], ['list']],

  /* Shared settings for all the projects below */
  use: {
    baseURL,

    /* Collect trace when retrying the failed test */
    trace: 'on-first-retry',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',

    /* Video on failure */
    video: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    /* Setup project for authentication state */
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    /* Desktop Chrome - primary browser */
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
      dependencies: ['setup'],
    },

    /* Firefox - staging/CI only */
    ...(env !== 'local' ? [{
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
      dependencies: ['setup'],
    }] : []),

    /* Safari - staging/CI only */
    ...(env !== 'local' ? [{
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
      },
      dependencies: ['setup'],
    }] : []),

    /* Mobile Chrome - responsive testing */
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 5'],
      },
      dependencies: ['setup'],
    },
  ],

  /* Run local dev server before starting tests */
  webServer: env === 'local' ? {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  } : undefined,
});
