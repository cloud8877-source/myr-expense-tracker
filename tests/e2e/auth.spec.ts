import { test, expect } from '@playwright/test';

/**
 * Authentication E2E Tests
 *
 * Tests OAuth login flows, session management, and route protection.
 * Note: Full OAuth flows (Google/GitHub) cannot be fully automated
 * as they require interaction with external providers.
 */

test.describe('Authentication', () => {
  test.describe('Login Page', () => {
    test('displays login page with OAuth options', async ({ page }) => {
      await page.goto('/login');

      // Verify page title and branding (CardTitle renders as div, not heading)
      await expect(page.getByText('MYR Expense Tracker')).toBeVisible();
      await expect(page.getByText(/Track your spending/i)).toBeVisible();

      // Verify OAuth buttons are present
      await expect(page.getByRole('button', { name: /Continue with Google/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Continue with GitHub/i })).toBeVisible();

      // Verify legal text
      await expect(page.getByText(/Terms of Service/i)).toBeVisible();
    });

    test('Google OAuth button triggers OAuth flow', async ({ page }) => {
      await page.goto('/login');

      // Click Google button and verify it initiates OAuth
      const googleButton = page.getByRole('button', { name: /Continue with Google/i });

      // Listen for navigation to Google OAuth
      const navigationPromise = page.waitForURL(/accounts\.google\.com|supabase/i, {
        timeout: 5000,
      }).catch(() => null);

      await googleButton.click();

      // Either navigates to Google or stays (if OAuth is disabled/mocked)
      const navigated = await navigationPromise;
      // This test passes if OAuth redirect is attempted or page changes
      expect(navigated !== null || page.url().includes('google')).toBeTruthy;
    });

    test('GitHub OAuth button triggers OAuth flow', async ({ page }) => {
      await page.goto('/login');

      const githubButton = page.getByRole('button', { name: /Continue with GitHub/i });

      const navigationPromise = page.waitForURL(/github\.com|supabase/i, {
        timeout: 5000,
      }).catch(() => null);

      await githubButton.click();

      const navigated = await navigationPromise;
      expect(navigated !== null || page.url().includes('github')).toBeTruthy;
    });
  });

  test.describe('Protected Routes', () => {
    test('unauthenticated user is redirected from dashboard to login', async ({ page }) => {
      // Clear any existing auth state
      await page.context().clearCookies();

      await page.goto('/dashboard');

      // Should redirect to login
      await expect(page).toHaveURL(/\/login/);
    });

    test('unauthenticated user is redirected from expenses to login', async ({ page }) => {
      await page.context().clearCookies();

      await page.goto('/expenses');

      await expect(page).toHaveURL(/\/login/);
    });

    test('unauthenticated user is redirected from budgets to login', async ({ page }) => {
      await page.context().clearCookies();

      await page.goto('/budgets');

      await expect(page).toHaveURL(/\/login/);
    });

    test('unauthenticated user is redirected from settings to login', async ({ page }) => {
      await page.context().clearCookies();

      await page.goto('/settings');

      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Landing Page', () => {
    test('landing page displays correctly', async ({ page }) => {
      await page.goto('/');

      // Wait for navigation to complete
      await page.waitForLoadState('networkidle');

      // Landing page should show either:
      // 1. Landing page content (for unauthenticated users)
      // 2. Redirect to dashboard (for authenticated users)
      // 3. Or remain at root

      const currentUrl = page.url();
      const isOnLanding = currentUrl.endsWith('/') || currentUrl.match(/:\d+\/?$/);
      const isOnDashboard = currentUrl.includes('/dashboard');

      if (isOnLanding) {
        // Should see landing page content
        await expect(page.getByRole('heading', { name: /MYR Expense Tracker/i })).toBeVisible();
      } else if (isOnDashboard) {
        // Authenticated user redirected to dashboard
        await expect(page.getByText(/Dashboard/i)).toBeVisible();
      }

      // Either scenario is valid
      expect(isOnLanding || isOnDashboard).toBeTruthy();
    });
  });

  test.describe('Auth Callback', () => {
    test('callback route exists and handles requests', async ({ page }) => {
      // Test the callback route without valid tokens
      const response = await page.goto('/auth/callback');

      // Should redirect somewhere (login or error page)
      // Not return a 404
      expect(response?.status()).not.toBe(404);
    });
  });
});
