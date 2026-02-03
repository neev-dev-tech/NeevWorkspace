import { test, expect } from '@playwright/test';

// Helper to login before tests
async function login(page: import('@playwright/test').Page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*dashboard/, { timeout: 15000 });
}

test.describe('Dashboard', () => {
    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('should display dashboard stats', async ({ page }) => {
        await page.waitForLoadState('networkidle');
        await expect(page.locator('main h1, main h2').first()).toBeVisible();
        await expect(page.locator('main')).toBeVisible();
    });

    test('should navigate to controls page', async ({ page }) => {
        await page.locator('nav a[href="/controls"]').click();
        await expect(page).toHaveURL(/.*controls/);
        // Wait for page header to ensure load
        await expect(page.locator('main h1')).toContainText('Control', { timeout: 15000 });
    });

    // test('should navigate to vendors page', async ({ page }) => {
    //     await page.locator('nav a[href="/vendors"]').click();
    //     await expect(page).toHaveURL(/.*vendors/);
    //     await expect(page.locator('main h1')).toContainText('Vendor', { timeout: 15000 });
    // });

    test('should navigate to audits page', async ({ page }) => {
        // Based on snapshot, link is /audits, not /audits/internal
        await page.locator('nav a[href="/audits"]').click();
        await expect(page).toHaveURL(/.*audits/);
    });
});
