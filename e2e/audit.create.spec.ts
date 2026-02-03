import { test, expect } from '@playwright/test';
import { ensureLoggedIn } from './helpers/auth';

test.describe('audit: create workflow', () => {
  test('open create audit modal and verify basic flow', async ({ page }) => {
    await ensureLoggedIn(page);

    await page.goto('/audits');
    await expect(page).toHaveURL(/.*audits/);

    // Try common create button labels
    let createBtn = page.locator('button:has-text("Create Audit")');
    if ((await createBtn.count()) === 0) createBtn = page.locator('button:has-text("New Audit")');
    if ((await createBtn.count()) === 0) createBtn = page.locator('a:has-text("Create Audit")');

    await expect(createBtn).toBeVisible({ timeout: 5000 });
    await createBtn.click();

    // Modal should appear - look for common modal headings or submit button
    const modal = page.locator('role=dialog >> text=/create|new audit/i');
    const submitBtn = page.locator('button:has-text("Create")');

    // At minimum, assert modal or submit button is visible so we can iterate to full form
    const visibleModal = (await modal.count()) > 0;
    const visibleSubmit = (await submitBtn.count()) > 0;

    expect(visibleModal || visibleSubmit).toBeTruthy();

    // TODO: Fill the audit form fields (name, scope, dates) and submit. This scaffold opens the modal.
  });
});
