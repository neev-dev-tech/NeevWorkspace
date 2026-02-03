import { Page } from '@playwright/test';

export async function loginAsAdmin(page: Page) {
  await page.goto('/login');
  await page.fill('input[type="email"]', 'admin@acme.com');
  await page.fill('input[type="password"]', 'password123');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 }),
    page.click('button[type="submit"]')
  ]);
}

export async function ensureLoggedIn(page: Page) {
  if (page.url().includes('/dashboard')) return;
  await loginAsAdmin(page);
}
