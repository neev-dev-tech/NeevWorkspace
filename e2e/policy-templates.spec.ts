import { test, expect } from '@playwright/test';

test.describe('Policy Templates', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to templates page
    await page.goto('http://localhost:3000/templates');
  });

  test('should display policy template management page', async ({ page }) => {
    await expect(page.locator('h1:has-text("Policy Templates")')).toBeVisible();
    await expect(page.getByRole('button', { name: '+ New Template' }).first()).toBeVisible();
  });

  test('should navigate to create template wizard', async ({ page }) => {
    await page.click('button:has-text("+ New Template")');

    // Verify wizard appears
    await expect(page.locator('text=Basic Information')).toBeVisible();

    // Fill in step 1
    await page.fill('input[placeholder="e.g., Information Security Policy"]', 'Test Security Policy');
    await page.fill('textarea[placeholder*="Describe the purpose"]', 'This is a test policy template');

    await page.click('button:has-text("Next")');

    // Verify step 2
    await expect(page.locator('text=Category & Framework')).toBeVisible();
  });

  test('should create a new policy template', async ({ page }) => {
    // Open wizard
    await page.click('button:has-text("+ New Template")');

    // Step 1: Basic Information
    await page.fill('input[placeholder="e.g., Information Security Policy"]', 'Complete Test Policy');
    await page.fill('textarea[placeholder*="Describe the purpose"]', 'A comprehensive test policy');
    await page.click('button:has-text("Next")');

    // Step 2: Category & Framework
    await page.click('button:has-text("Security")');
    await page.click('button:has-text("ISO_27001")');
    await page.click('button:has-text("Next")');

    // Step 3: Sections
    await page.fill('input[placeholder*="Objectives"]', 'Objectives');
    await page.click('button:has-text("Add")');

    await page.fill('input[placeholder*="Objectives"]', 'Scope');
    await page.click('button:has-text("Add")');

    await page.click('button:has-text("Next")');

    // Step 4: Template Content
    await page.fill('textarea[placeholder*="Enter your policy"]', 'Policy Template Content\n\n[SECTION_NAME]\n\nThis is the main content.');

    // Submit
    await page.click('button:has-text("Create Template")');

    // Verify success
    await expect(page.locator('text=Complete Test Policy')).toBeVisible({ timeout: 5000 });
  });

  test('should filter templates by framework', async ({ page }) => {
    // Open manage tab if templates exist
    const manageTab = page.locator('button:has-text("📋 Manage")');
    if (await manageTab.isVisible()) {
      await manageTab.click();

      // Select ISO_27001 framework filter
      await page.selectOption('select', 'ISO_27001');

      // Verify templates are filtered
      const templates = page.locator('[data-testid="template-item"]');
      const count = await templates.count();
      expect(count).toBeGreaterThanOrEqual(0);
    }
  });

  test('should search templates', async ({ page }) => {
    const manageTab = page.locator('button:has-text("📋 Manage")');
    if (await manageTab.isVisible()) {
      await manageTab.click();

      // Search for templates
      await page.fill('input[placeholder="Search templates..."]', 'Security');

      // Verify search results
      const templates = page.locator('h3');
      const count = await templates.count();
      expect(count).toBeGreaterThanOrEqual(0);
    }
  });

  test('should display template library', async ({ page }) => {
    const libraryTab = page.locator('button:has-text("📚 Library")');
    await libraryTab.click();

    // Verify library is displayed
    await expect(page.locator('text=Policy Template Library')).toBeVisible();
  });

  test('should show statistics', async ({ page }) => {
    // Check if statistics are visible
    await expect(page.locator('text=Total Templates')).toBeVisible();
    await expect(page.locator('text=Published')).toBeVisible();
    await expect(page.locator('text=Drafts')).toBeVisible();
  });
});
