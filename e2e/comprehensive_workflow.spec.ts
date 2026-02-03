import { test, expect } from '@playwright/test';

// Helper for Login
async function loginStandard(page: import('@playwright/test').Page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*dashboard/, { timeout: 15000 });
}

test.describe('Comprehensive Workflow', () => {

    test('Vendor Lifecycle: Create and Delete', async ({ page }) => {
        await loginStandard(page);
        await page.goto('/vendors');

        // Open Modal
        await page.locator('main button:has-text("Add Vendor")').click();

        // Scope to Modal
        const modal = page.locator('.fixed.inset-0').first();
        await expect(modal).toBeVisible();

        const vendorName = `Test Vendor ${Date.now()}`;
        await modal.locator('input[placeholder="e.g. Amazon Web Services"]').fill(vendorName);
        await modal.locator('select').selectOption({ label: 'Cloud Provider' });
        await modal.locator('button:has-text("MEDIUM")').click();

        // Submit - specific selector to avoid ambiguity
        await modal.locator('button[type="submit"]').click();

        // Wait for success message first to confirm action completed
        await expect(page.getByText('Vendor created')).toBeVisible({ timeout: 10000 });

        // Then verify modal closed
        await expect(modal).not.toBeVisible();

        // Reload to ensure data is fetched if SWR/Cache is stale
        await page.reload();
        await page.waitForLoadState('networkidle');

        // Use specific table row selector to avoid toast ambiguity
        const newVendorRow = page.locator('table tr', { hasText: vendorName });
        await expect(newVendorRow.first()).toBeVisible();

        // Delete
        // Find row with vendor name, then find Delete button
        // Assuming delete is the second button or by icon. 
        // In the table it's usually "Actions" column.
        // We'll trust the previous logic worked but add .first() if multiple rows match (should be unique by timestamp)
        // Wait for any animations
        await page.waitForTimeout(500);
        await newVendorRow.first().getByRole('button', { name: 'Delete' }).click();

        // Confirm
        const deleteModal = page.locator('.fixed.inset-0').last();
        await expect(deleteModal).toBeVisible();
        await deleteModal.locator('button:has-text("Delete")').click();

        await expect(newVendorRow).not.toBeVisible();
    });

    test('Policy Lifecycle: Create Policy', async ({ page }) => {
        await loginStandard(page);
        await page.goto('/policies');

        await page.locator('main button:has-text("New Policy")').click();

        const modal = page.locator('.fixed.inset-0').first();
        await expect(modal).toBeVisible();

        const policyTitle = `Test Policy ${Date.now()}`;
        await modal.locator('input').first().fill(policyTitle);
        await modal.locator('select').selectOption({ label: 'IT' });
        await modal.locator('input').nth(1).fill('http://example.com');

        await modal.locator('button:has-text("Create Policy")').click();

        await expect(modal).not.toBeVisible();
        await expect(page.locator(`text=${policyTitle}`)).toBeVisible();
    });

    test('Control Lifecycle: Create Control', async ({ page }) => {
        await loginStandard(page);
        await page.goto('/controls');

        await page.locator('main button:has-text("Add Control")').click();

        const modal = page.locator('.fixed.inset-0').first();
        await expect(modal).toBeVisible();

        const controlTitle = `Test Control ${Date.now()}`;
        await modal.locator('input').first().fill(controlTitle);
        await modal.locator('textarea').fill('Auto test desc');
        await modal.locator('select').selectOption({ label: 'SOC 2' });

        await modal.locator('button:has-text("Create Control")').click();

        await expect(modal).not.toBeVisible();
        await expect(page.locator(`text=${controlTitle}`)).toBeVisible();
    });

    test('Risk Lifecycle: Create Risk', async ({ page }) => {
        await loginStandard(page);
        await page.goto('/risks');

        await page.locator('main button:has-text("Add Risk")').click();

        const modal = page.locator('.fixed.inset-0').first();
        await expect(modal).toBeVisible();

        const riskDesc = `Test Risk ${Date.now()}`;
        await modal.locator('textarea').fill(riskDesc);
        await modal.locator('input[type="number"]').first().fill('3');
        await modal.locator('input[type="number"]').nth(1).fill('4');

        await modal.locator('button:has-text("Add Risk")').click();

        await expect(modal).not.toBeVisible();
        await expect(page.locator(`text=${riskDesc}`)).toBeVisible();

        // Verify Logic: Risk Score Calculation (3 * 4 = 12 -> HIGH)
        // Check if the row with the risk description also contains the formatted score
        const riskRow = page.locator('tr').filter({ hasText: riskDesc });
        await expect(riskRow).toContainText('12 - HIGH');
    });

    test('Integration: Check Page Load', async ({ page }) => {
        await loginStandard(page);
        await page.goto('/integrations');

        // Verify key elements based on actual page content
        await expect(page.locator('main h1')).toContainText('Automation Control Center', { timeout: 15000 });
        await expect(page.getByText('Orchestrating')).toBeVisible();
    });

});
