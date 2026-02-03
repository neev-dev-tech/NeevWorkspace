import { test, expect } from '@playwright/test';

async function login(page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
}

test.describe('Controls Module', () => {
    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('should allow creating, viewing, and updating a control', async ({ page }) => {
        // 1. Navigate to Controls
        await page.goto('/controls');
        await expect(page.getByRole('heading', { name: 'Controls' })).toBeVisible();

        // 2. Open Add Modal
        await page.getByRole('button', { name: 'Add Control' }).click();

        // 3. Fill Form
        const testControlTitle = `E2E Access Control ${Date.now()}`;
        // Inputs in this modal don't have IDs, so we target by placeholder or label text
        await page.fill('input[placeholder="e.g. Access Control Policy"]', testControlTitle);
        await page.fill('textarea[placeholder="Describe the control requirements..."]', 'Limit access to authorized users');

        await page.click('button:has-text("Create Control")');

        // 4. Verify Creation & Navigate
        await expect(page.getByText('Control created successfully')).toBeVisible();
        await expect(page.getByText(testControlTitle)).toBeVisible();

        // Click the title to View Details
        await page.click(`text=${testControlTitle}`);

        // 5. Detail Page
        await expect(page.getByRole('heading', { name: testControlTitle })).toBeVisible();

        // 6. Update Status
        await page.getByRole('button', { name: 'Update Status' }).click();
        await expect(page.getByRole('heading', { name: 'Update Workflow' })).toBeVisible();

        // Select 'IMPLEMENTED' - labeled as "Implemented" in UI helper? 
        // Logic: formatStatusLabel('IMPLEMENTED') -> 'Implemented'
        // But the button key is 'IMPLEMENTED'. 
        // Let's look for text "Implemented" inside the button.
        await page.click('button:has-text("Implemented")');

        // 7. Verify Update
        // Status badge should reflect "Implemented"
        await expect(page.getByText('Implemented', { exact: true })).toBeVisible();
    });
});
