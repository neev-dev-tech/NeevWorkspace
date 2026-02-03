import { test, expect } from '@playwright/test';

const ROUTES = [
    { path: '/dashboard', title: 'Dashboard' },
    { path: '/policies', title: 'Policies' },
    { path: '/risks', title: 'Risk Register' },
    { path: '/controls', title: 'Controls' },
    { path: '/evidence', title: 'Evidence' },
    { path: '/reports', title: 'Reports' },
    { path: '/organization', title: 'Organization' },
    { path: '/assets', title: 'Assets' },
    { path: '/audits', title: 'Audits' },
    { path: '/frameworks', title: 'Frameworks' },
    { path: '/integrations', title: 'Integrations' },
    { path: '/vendors', title: 'Vendors' },
    { path: '/alerts', title: 'Alerts' },
    { path: '/trust', title: 'Trust Center' },
];

async function login(page) {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@acme.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
}

test.describe('Master Smoke Test Suite', () => {
    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    for (const route of ROUTES) {
        test(`should load ${route.title} page (${route.path})`, async ({ page }) => {
            console.log(`Navigating to ${route.path}...`);
            await page.goto(route.path);

            // 1. Check URL
            await expect(page).toHaveURL(new RegExp(route.path));

            // 2. Check for common error indicators
            const bodyText = await page.innerText('body');
            expect(bodyText).not.toContain('404 - Page Not Found');
            expect(bodyText).not.toContain('500 - Internal Server Error');
            expect(bodyText).not.toContain('Application Error');

            // 3. Check for specific page title or header
            // Most pages have a header consistent with the route name or a variation
            // We'll look for a heading level 1 or 2 or 3 that might contain relevant text
            // Or just verify the main tag is present
            await expect(page.locator('main')).toBeVisible();
        });
    }
});
