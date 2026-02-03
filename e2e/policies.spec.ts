import { test, expect } from '@playwright/test';

async function login(page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
}

test.describe('Policies Module', () => {
    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('should allow creating and viewing a policy', async ({ page }) => {
        // 1. Navigate to Policies
        await page.goto('/policies');
        await expect(page.getByRole('heading', { name: 'Policies', exact: true })).toBeVisible();

        // 2. Open Create Modal
        await page.getByRole('button', { name: 'New Policy' }).click();

        // 3. Fill Form
        const testPolicyName = `E2E Test Policy ${Date.now()}`;
        await page.fill('#policy-title', testPolicyName);
        await page.fill('#policy-content', 'This is an automated test policy.');
        await page.fill('#policy-version', '1.0');

        await page.click('button:has-text("Create Policy")');

        // 4. Verify Creation
        // Expect toast or redirection
        await expect(page.getByText('Policy created successfully')).toBeVisible();
        await expect(page.getByText(testPolicyName)).toBeVisible();

        // 5. View Details
        await page.click(`text=${testPolicyName}`);
        // Expect detail view
        await expect(page.getByRole('heading', { name: testPolicyName })).toBeVisible();

        // Close modal
        await page.getByRole('button', { name: 'Close', exact: true }).click();
    });
});
