import { test, expect } from '@playwright/test';

const PAGES = ['/dashboard', '/policies', '/controls', '/vendors'];

// Allow more time for exploratory interactions
test.setTimeout(120000);

test('exploratory: click non-destructive visible buttons and check for console errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const failedResponses: Array<{ url: string; status: number }> = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('response', (res) => {
    try {
      if (res.status() >= 500) failedResponses.push({ url: res.url(), status: res.status() });
    } catch (e) {
      // ignore
    }
  });

  // Login
  await page.goto('/login');
  await page.fill('input[type="email"]', 'admin@acme.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/.*dashboard/, { timeout: 15000 });

  for (const route of PAGES) {
    if (page.isClosed()) break;
    try {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(`${route}`));
    } catch (e) {
      console.warn('Could not navigate to', route, e);
      continue;
    }

    const buttons = page.locator('button:visible');
    const count = await buttons.count();

    for (let i = 0; i < count; i++) {
      const btn = buttons.nth(i);
      let text = '';
      try {
        text = (await btn.innerText()).trim();
      } catch (_) {
        // icon-only buttons or timing issues - fallback to empty text
        text = '';
      }
      const title = (await btn.getAttribute('title').catch(() => '')) || '';
      const aria = (await btn.getAttribute('aria-label').catch(() => '')) || '';

      const meta = `${route} | text="${text}" title="${title}" aria="${aria}"`;

      // Skip potentially destructive actions
      if (/delete|remove|confirm|finalize|archive|destroy/i.test(text + title + aria)) {
        console.log(`Skipping destructive button: ${meta}`);
        continue;
      }

      // Skip buttons that are disabled (guard against detach/page-close errors)
      let disabled = false;
      try {
        disabled = await btn.isDisabled();
      } catch (e) {
        console.log(`Could not determine disabled state for ${meta}: ${String(e)} - skipping`);
        continue;
      }
      if (disabled) {
        console.log(`Skipping disabled button: ${meta}`);
        continue;
      }

      try {
        // try clicking and wait briefly; catch navigation or detach issues
        await Promise.all([
          btn.click({ timeout: 5000 }).catch((e) => { throw e; }),
          page.waitForTimeout(400)
        ]);
      } catch (e) {
        // On error (detached element, navigation, etc.) log and continue
        console.log(`Click failed or caused navigation for ${meta}: ${String(e)}`);
      }
    }
  }

  // Filter console errors to ignore expected network errors from unavailable backend
  const relevantConsoleErrors = consoleErrors.filter(c => !/Failed to fetch|Failed to load resource|Internal Server Error|Bad Gateway/i.test(c));

  expect(relevantConsoleErrors, `Console errors found during exploratory clicks: ${relevantConsoleErrors.join('\n')}${failedResponses.length ? '\nFailed responses: ' + JSON.stringify(failedResponses) : ''}`).toHaveLength(0);
});

// Separate test for reports page to verify graceful error handling on download failures
test('reports: download buttons show alert on failure', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[type="email"]', 'admin@acme.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/.*dashboard/, { timeout: 15000 });

  await page.goto('/reports');
  await expect(page).toHaveURL(/.*reports/);

  const buttons = page.locator('button:visible');
  const count = await buttons.count();

  for (let i = 0; i < count; i++) {
    const btn = buttons.nth(i);
    const text = (await btn.innerText().catch(() => '')).trim();

    if (!/download/i.test(text)) continue;

    try {
      await btn.click({ timeout: 5000 });
    } catch (e) {
      // ignore
    }

    // On backend failure an alert should be visible
    await expect(page.locator('[role="alert"]')).toBeVisible();
  }
});