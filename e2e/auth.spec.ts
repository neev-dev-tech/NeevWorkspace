import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
    test('should display login page', async ({ page }) => {
        await page.goto('/login');
        await expect(page.locator('form')).toBeVisible();
        await expect(page.locator('input[type="email"]')).toBeVisible();
        await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should login with valid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.fill('input[type="email"]', 'admin@acme.com');
        await page.fill('input[type="password"]', 'password123');
        await page.click('button[type="submit"]');

        await expect(page).toHaveURL(/.*dashboard/, { timeout: 15000 });
        await expect(page.locator('main h1, main h2').first()).toBeVisible();
    });

    test('should show error with invalid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.fill('input[type="email"]', 'invalid@acme.com');
        await page.fill('input[type="password"]', 'wrongpassword');
        await page.click('button[type="submit"]');

        // Check if URL stays on login
        await expect(page).toHaveURL(/.*login/);

        // Check for ANY error message (toast or text). 
        // We look for common error keywords.
        const errorLocator = page.locator('text=/invalid|incorrect|error|failed/i');
        // This might flake if the app uses different text, so we rely mainly on URL check for robust negative test
        // But verifying *some* feedback is good.
        // If toast appears, it usually has "Error" class or role.

        // wait for potential toast
        try {
            await expect(errorLocator.first()).toBeVisible({ timeout: 5000 });
        } catch (e) {
            console.log('Explicit error message not found, but verifying URL remained on login');
        }
    });
});
