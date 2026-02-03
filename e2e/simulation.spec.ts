import { test, expect } from '@playwright/test';

// Helper for login (simplified based on assumption, might need adjustment)
async function login(page) {
    // Assuming a seed user or standard dev credential
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123'); // Standard test credential
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
}

test.describe('Simulation Framework', () => {
    test.beforeEach(async ({ page }) => {
        // Mock the simulation action to avoid poluting DB? 
        // Or run real? Let's run real for now as it's "Generative" and we want to see it work.
        // But we need to be logged in.
        await login(page);
    });

    test('should trigger a Ransomware Simulation', async ({ page }) => {
        // Navigate to Admin Settings
        await page.goto('/organization');

        // Click Simulation Tab
        await page.getByRole('button', { name: 'Digital Twin Sim' }).click();

        // Verify Panel is visible
        await expect(page.getByText('Synthetic Simulation')).toBeVisible();

        // Trigger Scenario
        // Note: The UI has a card "Ransomware Attack".
        // Use a locator that finds the specific card's button or the card itself.
        const ransomwareCard = page.getByRole('button', { name: 'Ransomware Attack' });
        await expect(ransomwareCard).toBeVisible();

        await ransomwareCard.click();

        // Expect loading state
        await expect(page.getByText('AI is generating scenario events...')).toBeVisible();

        // Expect success message
        // The UI shows "Simulation complete!" on success.
        // Timeout might need to be increased as AI call takes time.
        await expect(page.getByText('Simulation complete!')).toBeVisible({ timeout: 20000 });
    });
});
