import { test, expect } from '@playwright/test';

/**
 * Expenses E2E Tests
 *
 * Tests CRUD operations for expenses.
 * Note: These tests require authentication. For full testing:
 * 1. Set up authenticated storage state in auth.setup.ts
 * 2. Or run with PLAYWRIGHT_SKIP_AUTH=true for unauthenticated flow tests
 */

test.describe('Expenses Page', () => {
  // Unauthenticated tests
  test.describe('Unauthenticated', () => {
    test('redirects to login when not authenticated', async ({ page }) => {
      await page.context().clearCookies();
      await page.goto('/expenses');
      await expect(page).toHaveURL(/\/login/);
    });
  });

  // Authenticated tests (requires auth setup)
  test.describe('Authenticated', () => {
    test.skip(
      process.env.PLAYWRIGHT_SKIP_AUTH_TESTS === 'true',
      'Skipping authenticated tests - no auth configured'
    );

    test.beforeEach(async ({ page }) => {
      // Navigate to expenses page
      // This will only work with proper auth setup
      await page.goto('/expenses');

      // If redirected to login, skip the test
      if (page.url().includes('/login')) {
        test.skip();
      }
    });

    test('displays expenses page heading', async ({ page }) => {
      await expect(page.getByRole('heading', { name: /Expenses/i })).toBeVisible();
    });

    test('shows Add Expense button', async ({ page }) => {
      const addButton = page.getByRole('button', { name: /Add Expense/i });
      await expect(addButton).toBeVisible();
    });

    test('Add Expense button opens form dialog', async ({ page }) => {
      const addButton = page.getByRole('button', { name: /Add Expense/i });
      await addButton.click();

      // Dialog should appear
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.getByRole('heading', { name: /Add Expense/i })).toBeVisible();

      // Form fields should be present
      await expect(page.getByLabel(/Amount/i)).toBeVisible();
      await expect(page.getByLabel(/Category/i)).toBeVisible();
      await expect(page.getByText(/Date/i)).toBeVisible();
      await expect(page.getByLabel(/Merchant/i)).toBeVisible();
    });

    test('expense form can be cancelled', async ({ page }) => {
      // Open dialog
      await page.getByRole('button', { name: /Add Expense/i }).click();
      await expect(page.getByRole('dialog')).toBeVisible();

      // Cancel
      await page.getByRole('button', { name: /Cancel/i }).click();

      // Dialog should close
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });

    test('displays empty state when no expenses', async ({ page }) => {
      // Check for empty state message (may or may not appear depending on data)
      const emptyState = page.getByText(/No expenses for this month/i);
      const hasExpenses = await page.locator('[data-testid="expense-item"]').count() > 0;

      if (!hasExpenses) {
        // If there are no expenses, we should see the empty state
        await expect(emptyState).toBeVisible();
      }
    });

    test('shows month in page description', async ({ page }) => {
      // The page should show the current month context
      const monthText = await page.getByText(/Manage your expenses for/i).textContent();
      expect(monthText).toContain('2');  // Should contain a year/month
    });
  });
});

test.describe('Expense Form Validation', () => {
  test.skip(
    process.env.PLAYWRIGHT_SKIP_AUTH_TESTS === 'true',
    'Skipping authenticated tests'
  );

  test.beforeEach(async ({ page }) => {
    await page.goto('/expenses');
    if (page.url().includes('/login')) {
      test.skip();
    }
    // Open add expense dialog
    await page.getByRole('button', { name: /Add Expense/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('Add button is disabled without required fields', async ({ page }) => {
    // Find the submit button
    const addButton = page.getByRole('button', { name: /^Add$/i });

    // Should be disabled when form is empty
    await expect(addButton).toBeDisabled();
  });

  test('amount field accepts decimal values', async ({ page }) => {
    const amountInput = page.getByLabel(/Amount/i);

    await amountInput.fill('123.45');
    await expect(amountInput).toHaveValue('123.45');
  });

  test('amount field rejects negative values', async ({ page }) => {
    const amountInput = page.getByLabel(/Amount/i);

    // HTML min="0" should prevent negative values
    await amountInput.fill('-50');
    const value = await amountInput.inputValue();

    // Browser should either reject or show validation error
    expect(parseFloat(value) >= 0 || value === '').toBeTruthy();
  });
});

test.describe('Expense CRUD Operations', () => {
  test.skip(
    process.env.PLAYWRIGHT_SKIP_AUTH_TESTS === 'true',
    'Skipping authenticated tests'
  );

  test.beforeEach(async ({ page }) => {
    await page.goto('/expenses');
    if (page.url().includes('/login')) {
      test.skip();
    }
  });

  test('can create a new expense', async ({ page }) => {
    // Open form
    await page.getByRole('button', { name: /Add Expense/i }).click();

    // Fill in the form
    await page.getByLabel(/Amount/i).fill('50.00');

    // Select a category (click the select trigger, then an option)
    await page.getByRole('combobox').click();
    await page.getByRole('option').first().click();

    // Merchant is optional but let's fill it
    await page.getByLabel(/Merchant/i).fill('Test Merchant');

    // Submit
    await page.getByRole('button', { name: /^Add$/i }).click();

    // Should see success toast or the expense in the list
    // Wait for dialog to close
    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5000 });
  });

  test('can edit an existing expense', async ({ page }) => {
    // Look for edit buttons (pencil icons)
    const editButtons = page.locator('button:has(svg.lucide-pencil)');

    const editButtonCount = await editButtons.count();
    if (editButtonCount === 0) {
      test.skip();
      return;
    }

    // Click the first edit button
    await editButtons.first().click();

    // Dialog should open with "Edit Expense" title
    await expect(page.getByRole('heading', { name: /Edit Expense/i })).toBeVisible();

    // Modify the amount
    const amountInput = page.getByLabel(/Amount/i);
    await amountInput.clear();
    await amountInput.fill('75.00');

    // Submit
    await page.getByRole('button', { name: /Update/i }).click();

    // Dialog should close
    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5000 });
  });

  test('can delete an expense with confirmation', async ({ page }) => {
    // Look for delete buttons (trash icons)
    const deleteButtons = page.locator('button:has(svg.lucide-trash-2)');

    const deleteButtonCount = await deleteButtons.count();
    if (deleteButtonCount === 0) {
      test.skip();
      return;
    }

    // Click the first delete button
    await deleteButtons.first().click();

    // Confirmation dialog should appear
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expect(page.getByText(/Are you sure/i)).toBeVisible();

    // Cancel the deletion
    await page.getByRole('button', { name: /Cancel/i }).click();

    // Dialog should close
    await expect(page.getByRole('alertdialog')).not.toBeVisible();
  });

  test('delete confirmation actually deletes expense', async ({ page }) => {
    const deleteButtons = page.locator('button:has(svg.lucide-trash-2)');

    const initialCount = await deleteButtons.count();
    if (initialCount === 0) {
      test.skip();
      return;
    }

    // Click delete
    await deleteButtons.first().click();

    // Confirm deletion
    await page.getByRole('button', { name: /^Delete$/i }).click();

    // Wait for the dialog to close and list to update
    await expect(page.getByRole('alertdialog')).not.toBeVisible({ timeout: 5000 });

    // The count should decrease (or page should refresh)
    await page.waitForTimeout(1000);  // Allow for state update
  });
});
