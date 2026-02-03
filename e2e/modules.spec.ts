import { test, expect } from '@playwright/test';

// Reuse login helper
async function login(page: import('@playwright/test').Page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*dashboard/, { timeout: 15000 });
}

test.describe('Extended Modules Coverage', () => {
    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('Evidence Module', async ({ page }) => {
        await page.goto('/evidence');
        await expect(page.locator('main h1')).toContainText('Evidence');
        await expect(page.locator('table, .grid').first()).toBeVisible();
    });

    test('Audits Module', async ({ page }) => {
        await page.goto('/audits');
        await expect(page.locator('main h1')).toBeVisible();

        await page.goto('/audits/internal');
        await expect(page.locator('main h1')).toContainText(/Audit|Internal/i);
    });

    test('Frameworks Module Lifecycle', async ({ page }) => {
        await page.goto('/frameworks');
        await expect(page.locator('main h1')).toContainText('Frameworks');

        // Check Standard Frameworks
        await expect(page.locator('text=/SOC 2|ISO/i').first()).toBeVisible();

        // Create Custom Framework
        // Click either the top button or the card button
        await page.locator('button:has-text("Add Framework")').first().click();

        const modal = page.locator('.fixed.inset-0').first();
        await expect(modal).toBeVisible();

        const fwName = `Custom FW ${Date.now()}`;
        await modal.locator('input[placeholder*="Internal Security"]').fill(fwName);
        await modal.locator('textarea').fill('My custom framework desc');

        await modal.locator('button:has-text("Create Framework")').click();

        // Verify creation
        await expect(modal).not.toBeVisible();
        await expect(page.locator(`text=${fwName}`)).toBeVisible();

        // Verify "Custom" badge
        const fwCard = page.locator('.bg-white', { hasText: fwName }).first();
        await expect(fwCard).toContainText('Custom');
    });

    test('Automated Tests Module', async ({ page }) => {
        await page.goto('/tests');
        await expect(page.locator('main h1')).toContainText(/Test|Automation/i);
        await expect(page.locator('button:has-text("Run")').first()).toBeVisible();
    });

    test('Vault Module', async ({ page }) => {
        await page.goto('/vault');
        await expect(page.locator('main h1')).toContainText('Vault');
        await expect(page.locator('table, .grid').first()).toBeVisible();
    });

    test('Trust Center', async ({ page }) => {
        await page.goto('/trust');
        await expect(page.locator('main h1')).toContainText(/Trust|Center/i);
        await expect(page.locator('button').first()).toBeVisible();
    });
});
