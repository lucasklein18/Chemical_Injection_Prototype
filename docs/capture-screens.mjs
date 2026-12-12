import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'screenshots');
fs.mkdirSync(outDir, { recursive: true });

const BASE = 'http://localhost:5173';

async function selectRole(page, roleFragment) {
  const select = page.locator('select[aria-label="Switch demo user and role"]');
  await select.waitFor({ state: 'visible' });
  const option = select.locator('option').filter({ hasText: roleFragment }).first();
  const value = await option.getAttribute('value');
  await select.selectOption(value);
  await page.waitForTimeout(500);
}

async function shot(page, name) {
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log('saved', name);
}

async function go(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  await go(page, '/');
  await selectRole(page, 'Sales');

  // --- Sales (SPA navigation after role selected) ---
  await page.locator('a.nav-link', { hasText: 'Dashboard' }).click();
  await page.waitForTimeout(600);
  await shot(page, '01_sales_dashboard');

  await page.locator('a.nav-link', { hasText: 'Sites' }).click();
  await page.waitForTimeout(400);
  await shot(page, '02_sales_sites_list');

  const addSite = page.getByRole('button', { name: 'Add Site' });
  if (await addSite.count()) {
    await addSite.click();
    await page.waitForTimeout(400);
  }
  await shot(page, '03_sales_add_site');

  await page.locator('a.nav-link', { hasText: 'Analytics' }).click();
  await page.waitForTimeout(700);
  await shot(page, '04_sales_analytics');

  // open Equipment
  const equipToggle = page.locator('button.nav-collapse-toggle', { hasText: 'Equipment' });
  if (await equipToggle.count()) {
    const expanded = await equipToggle.getAttribute('aria-expanded');
    if (expanded !== 'true') await equipToggle.click();
  }
  await page.locator('a.nav-link', { hasText: 'Tanks' }).click();
  await page.waitForTimeout(400);
  await shot(page, '05_sales_tanks_list');

  await page.getByRole('link', { name: 'Add Tank' }).click();
  await page.waitForTimeout(400);
  await shot(page, '06_sales_add_tank');

  if (await equipToggle.count()) {
    const expanded = await equipToggle.getAttribute('aria-expanded');
    if (expanded !== 'true') await equipToggle.click();
  }
  await page.locator('a.nav-link', { hasText: 'Wells' }).click();
  await page.waitForTimeout(400);
  await shot(page, '07_sales_wells_list');

  await page.getByRole('link', { name: 'Add Well' }).click();
  await page.waitForTimeout(400);
  await shot(page, '08_sales_add_well');

  // --- Field Technician ---
  await selectRole(page, 'Field Technician');
  await page.locator('a.nav-link', { hasText: 'Associations map' }).click();
  await page.waitForTimeout(900);
  await shot(page, '09_tech_associations');

  await page.locator('a.nav-link', { hasText: 'Analytics' }).click();
  await page.waitForTimeout(900);
  await shot(page, '10_tech_analytics');

  // --- Support / Backoffice ---
  await selectRole(page, 'Support');
  await page.waitForTimeout(500);
  // may redirect away from analytics; go to administration
  const adminLink = page.locator('a.nav-link', { hasText: 'Administration' });
  if (await adminLink.count()) {
    await adminLink.click();
  } else {
    await go(page, '/administration');
    await selectRole(page, 'Support');
  }
  await page.waitForTimeout(600);
  await shot(page, '11_backoffice_administration');

  await browser.close();
  console.log('done');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
