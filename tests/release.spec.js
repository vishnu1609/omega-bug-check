import { expect, test } from '@playwright/test';

/* faults found in the final release check, so they cannot come back */
const PAGES = ['./', 'add-to-cart-not-working.html', 'prices-or-pictures-missing.html', 'shop-looks-broken-on-phones.html'];
test('the report is not promised to have a picture of every problem', async ({ request }) => { for (const p of PAGES) expect(await (await request.get(p)).text(), p).not.toMatch(/a picture and a (suggested )?fix/); });
for (const path of PAGES) test(`the skip link stays out of sight with very large text, and still works: ${path}`, async ({ page }) => {
  await page.goto(path); await page.locator('.skip').evaluate(e => { document.documentElement.style.fontSize = '200%'; document.body.style.fontSize = '38px'; }); const low = () => page.locator('.skip').evaluate(e => e.getBoundingClientRect().bottom);
  await expect.poll(low).toBeLessThan(0); await page.locator('.skip').focus(); await expect.poll(low).toBeGreaterThan(40); });
