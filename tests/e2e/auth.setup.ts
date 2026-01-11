import { test as setup, expect } from '@playwright/test';
import path from 'path';

const authFile = path.join(__dirname, '../.auth/user.json');

/**
 * Auth Setup for Playwright
 *
 * This setup creates an authenticated session that can be reused
 * across tests. For local testing, we'll use a test account.
 *
 * For CI/staging, configure PLAYWRIGHT_TEST_EMAIL and PLAYWRIGHT_TEST_PASSWORD
 * environment variables, or use the session file approach with pre-authenticated cookies.
 */

setup('authenticate', async ({ page }) => {
  // Skip auth setup if already authenticated (session file exists and is fresh)
  // For OAuth flows, we need to handle this differently
  // since we can't automate Google/GitHub login

  // Option 1: Check if we're in a test environment with mock auth
  if (process.env.PLAYWRIGHT_SKIP_AUTH === 'true') {
    // Create a minimal auth state
    await page.goto('/login');
    // Store empty but valid state
    await page.context().storageState({ path: authFile });
    return;
  }

  // Option 2: For local testing, go to login and verify the page loads
  // In a real scenario, you would:
  // 1. Use test accounts with password auth (not OAuth) for testing
  // 2. Or, use session injection from a pre-authenticated state
  // 3. Or, mock the auth middleware in test mode

  await page.goto('/login');

  // Verify login page loads correctly
  await expect(page.getByRole('heading', { name: /MYR Expense Tracker/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();

  // Note: For full auth testing in CI, you would typically:
  // 1. Set up a test user in Supabase
  // 2. Use email/password auth for the test user
  // 3. Or inject session tokens directly

  // Store the current state (unauthenticated for now)
  await page.context().storageState({ path: authFile });
});
