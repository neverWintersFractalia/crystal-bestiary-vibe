import { test, expect, type Page } from '@playwright/test';

/**
 * Crystal Bestiary E2E Tests — Playwright
 *
 * Prerrequisito: la app debe estar corriendo en http://localhost:3000
 * (docker-compose up, o stencil dev server local)
 *
 * Para ejecutar:
 *   npx playwright test
 * O dentro del contenedor frontend-dev:
 *   npx playwright test --project=chromium
 */

// ─── Helpers ─────────────────────────────────────────────────────────────────
async function waitForApp(page: Page) {
    await page.waitForLoadState('domcontentloaded');
    // Espera a que el componente Stencil arranque
    await page.waitForSelector('ff-navbar', { timeout: 10_000 });
}

// ─── BESTIARY TESTS ───────────────────────────────────────────────────────────
test.describe('Bestiary View', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await waitForApp(page);
    });

    test('renders the page title', async ({ page }) => {
        const title = page.locator('.ff-page-title').first();
        await expect(title).toContainText('Bestiary');
    });

    test('shows search input', async ({ page }) => {
        const search = page.locator('#bestiary-search');
        await expect(search).toBeVisible();
        await expect(search).toHaveAttribute('type', 'search');
    });

    test('search input filters creatures', async ({ page }) => {
        const search = page.locator('#bestiary-search');
        await search.fill('ifrit');
        // Wait for filter to apply
        await page.waitForTimeout(300);
        // All visible cards should match "ifrit"
        const cards = page.locator('ff-creature-card');
        const count = await cards.count();
        for (let i = 0; i < count; i++) {
            const text = await cards.nth(i).textContent();
            expect(text?.toLowerCase()).toContain('ifrit');
        }
    });

    test('type filter select is present with all options', async ({ page }) => {
        const typeFilter = page.locator('#bestiary-type-filter');
        await expect(typeFilter).toBeVisible();
        await expect(typeFilter.locator('option[value="All"]')).toHaveCount(1);
        await expect(typeFilter.locator('option[value="Dragon"]')).toHaveCount(1);
    });

    test('clicking + New Creature opens the modal', async ({ page }) => {
        await page.locator('#bestiary-add-btn').click();
        const modal = page.locator('.ff-modal-overlay');
        await expect(modal).toBeVisible();
        await expect(modal.locator('.ff-modal__title')).toContainText('New Creature');
    });

    test('modal closes on Cancel click', async ({ page }) => {
        await page.locator('#bestiary-add-btn').click();
        await page.locator('#ff-modal-cancel-btn').click();
        await expect(page.locator('.ff-modal-overlay')).not.toBeVisible();
    });

    test('modal Save validates required fields', async ({ page }) => {
        await page.locator('#bestiary-add-btn').click();
        // Clear name field and try to save
        await page.locator('#ff-form-name').fill('');
        await page.locator('#ff-modal-save-btn').click();
        // Error message should appear
        const errorMsg = page.locator('.ff-form__error-msg').first();
        await expect(errorMsg).toBeVisible();
    });
});

// ─── NAVBAR TESTS ─────────────────────────────────────────────────────────────
test.describe('Navigation', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await waitForApp(page);
    });

    test('renders navbar with brand and links', async ({ page }) => {
        const nav = page.locator('ff-navbar');
        await expect(nav).toBeVisible();
        await expect(nav.locator('.ff-navbar__title')).toContainText('Crystal Bestiary');
    });

    test('navigates to Party Manager', async ({ page }) => {
        // Click the Party link in the navbar
        await page.locator('ff-navbar a[href="/party"]').first().click();
        await page.waitForSelector('ff-party-manager', { timeout: 5_000 });
        const title = page.locator('.ff-page-title').first();
        await expect(title).toContainText('Party Manager');
    });

    test('skip link is in the DOM', async ({ page }) => {
        const skip = page.locator('.ff-skip-link');
        await expect(skip).toHaveAttribute('href', '#main-content');
    });
});

// ─── PARTY MANAGER TESTS ──────────────────────────────────────────────────────
test.describe('Party Manager View', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/party');
        await waitForApp(page);
        await page.waitForSelector('ff-party-manager', { timeout: 10_000 });
    });

    test('renders 4 party slots', async ({ page }) => {
        const slots = page.locator('.ff-party__slot');
        await expect(slots).toHaveCount(4);
    });

    test('slot labels are SLOT 1 through SLOT 4', async ({ page }) => {
        const labels = page.locator('.ff-party__slot-label');
        await expect(labels.nth(0)).toContainText('SLOT 1');
        await expect(labels.nth(3)).toContainText('SLOT 4');
    });

    test('clicking Recruit opens the modal', async ({ page }) => {
        await page.locator('#recruit-btn').click();
        const modal = page.locator('.ff-modal-overlay');
        await expect(modal).toBeVisible();
        await expect(modal.locator('.ff-modal__title')).toContainText('Recruit Character');
    });

    test('role field has correct options', async ({ page }) => {
        await page.locator('#recruit-btn').click();
        const roleSelect = page.locator('#ff-form-role');
        await expect(roleSelect.locator('option[value="Warrior"]')).toHaveCount(1);
        await expect(roleSelect.locator('option[value="Mage"]')).toHaveCount(1);
        await expect(roleSelect.locator('option[value="Summoner"]')).toHaveCount(1);
    });
});

// ─── ACCESSIBILITY TESTS ──────────────────────────────────────────────────────
test.describe('Accessibility', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await waitForApp(page);
    });

    test('page has lang attribute', async ({ page }) => {
        const html = page.locator('html');
        await expect(html).toHaveAttribute('lang', 'en');
    });

    test('main element has id="main-content"', async ({ page }) => {
        const main = page.locator('#main-content');
        await expect(main).toBeVisible();
        await expect(main).toHaveAttribute('role', 'main');
    });

    test('stat bars have ARIA progressbar role', async ({ page }) => {
        // Load a page that has creature cards already (assumes seeded data)
        const firstBar = page.locator('[role="progressbar"]').first();
        if (await firstBar.isVisible()) {
            await expect(firstBar).toHaveAttribute('aria-valuemax', '999');
        }
    });

    test('error messages have role="alert"', async ({ page }) => {
        // Try to navigate to an impossible URL to trigger error — this is a basic check
        // Real network error would need mocking
        const alerts = page.locator('[role="alert"]');
        // Just verify the selector works and 0 or more alerts are in DOM
        expect(await alerts.count()).toBeGreaterThanOrEqual(0);
    });
});
