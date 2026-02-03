import { test, expect } from '@playwright/test';
import { ensureLoggedIn } from './helpers/auth';

test.describe('tenant: create workflow', () => {
  test('open create tenant / organization modal', async ({ page }) => {
    await ensureLoggedIn(page);

    await page.goto('/organization');
    await expect(page).toHaveURL(/.*organization/);

    // Try several common buttons that open tenant/org creation
    let createBtn = page.locator('button:has-text("Create Tenant")');
    if ((await createBtn.count()) === 0) createBtn = page.locator('button:has-text("Invite Team")');
    if ((await createBtn.count()) === 0) createBtn = page.locator('a:has-text("Create Tenant")');

    await expect(createBtn).toBeVisible({ timeout: 5000 });
    await createBtn.click();

    // Assert modal or form visible
    const modal = page.locator('role=dialog >> text=/tenant|organization|invite/i');
    const submitBtn = page.locator('button:has-text("Invite")');

    const visibleModal = (await modal.count()) > 0;
    const visibleSubmit = (await submitBtn.count()) > 0;
    expect(visibleModal || visibleSubmit).toBeTruthy();

    // TODO: Fill tenant fields (name, domain, admin user) and submit; assert created tenant appears.
  });
});
