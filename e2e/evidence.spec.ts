import { test, expect } from '@playwright/test';

async function login(page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
}

test.describe('Evidence Module', () => {
    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('should allow creating a task and uploading evidence', async ({ page }) => {
        // 1. Navigate to Evidence
        await page.goto('/evidence');
        await expect(page.getByRole('heading', { name: 'Evidence Tasks' })).toBeVisible();

        // 2. Open Create Modal
        await page.getByRole('button', { name: '+ Create Task' }).click();
        await expect(page.getByRole('heading', { name: 'New Evidence Task' })).toBeVisible();

        // 3. Fill Form
        const taskTitle = `Evidence Request ${Date.now()}`;
        await page.fill('input[aria-label="Task title"]', taskTitle);

        // Select Control - try to select the first available option that isn't the placeholder
        const select = page.locator('select[aria-label="Select Control"]');
        await select.click();
        // Select the second option (index 1) which should be a real control
        // Or just select by value if we knew it, but index is safer for generic testing
        await select.selectOption({ index: 1 });

        await page.fill('input[aria-label="Due Date"]', '2025-12-31');

        await page.locator('form button[type="submit"]').click();

        // 4. Verify Creation
        await expect(page.getByText('Evidence task created')).toBeVisible();
        await expect(page.getByText(taskTitle)).toBeVisible();

        // 5. Mock Upload
        // The upload input is hidden, but there is a button that triggers it.
        // Playwright can interact with the hidden input directly if we target it.
        // The input is: <input type="file" className="hidden" ... /> near the Release button.
        // We need to target the input associated with our specific task row.

        const row = page.getByRole('row', { name: taskTitle });

        // Set input files
        // We'll create a dummy buffer
        const buffer = Buffer.from('test content');
        await row.locator('input[type="file"]').setInputFiles({
            name: 'evidence.txt',
            mimeType: 'text/plain',
            buffer
        });

        // The UI might need us to click "Upload" button?
        // Code: onChange={(e) => handleQuickUpload(task.id, e.target.files)}
        // So just setting input files triggers the upload logic immediately.

        // 6. Verify Upload Success
        await expect(page.getByText('File uploaded successfully')).toBeVisible();
    });
});
