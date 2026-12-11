import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { openGame, trackErrors, CV_SECTIONS, BOSS_SLUGS } from './helpers';

test('"Skip the game" goes to /cv and every section is there', async ({ page }) => {
  await openGame(page);
  await page.getByRole('link', { name: 'SKIP THE GAME' }).click();
  await expect(page).toHaveURL(/\/cv$/);
  for (const id of CV_SECTIONS) await expect(page.locator(`#${id}`), `section #${id}`).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Anurag Pathak' })).toBeVisible();
  // the four defect reports are linked from Plain Mode
  for (const slug of Object.values(BOSS_SLUGS)) await expect(page.locator(`a[href="/cases/${slug}"]`)).toHaveCount(1);
  // the phone number is shown, with a working call link
  await expect(page.getByRole('link', { name: 'Call +91-9525500039' }).first()).toHaveAttribute('href', 'tel:+919525500039');
});

test('/cv returns 200', async ({ request }) => {
  expect((await request.get('/cv')).status()).toBe(200);
});

test('the CV PDF link returns 200', async ({ request }) => {
  const pdf = join(process.cwd(), 'public', 'Anurag_Pathak_CV.pdf');
  test.skip(!existsSync(pdf), 'TODO: add public/Anurag_Pathak_CV.pdf — until then the site shows a [TODO: add PDF] placeholder instead of a link');
  const res = await request.get('/Anurag_Pathak_CV.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

test('404 page is styled as LEVEL NOT FOUND', async ({ page }) => {
  const res = await page.goto('/no-such-level');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'LEVEL NOT FOUND' })).toBeVisible();
});

test('no broken internal links, no console errors', async ({ page, request }) => {
  test.setTimeout(120_000);
  const errors = trackErrors(page);
  const pages = ['/', '/cv', ...Object.values(BOSS_SLUGS).map((s) => `/cases/${s}`), '/robots.txt', '/sitemap-index.xml'];
  const links = new Set<string>();
  for (const p of pages) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(200);
    if (p.endsWith('.txt') || p.endsWith('.xml')) continue;
    await page.goto(p);
    if (p === '/') {
      await expect(page.locator('#t-pct')).toHaveText('100%', { timeout: 20_000 });
      // walk to the end so every level's art gets built
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator('#hud-level')).toHaveText('PLAYER 2');
    }
    const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href') || ''));
    for (const h of hrefs) if (h.startsWith('/')) links.add(h.split('#')[0]);
  }
  for (const l of links) {
    if (l === '/Anurag_Pathak_CV.pdf' && !existsSync(join(process.cwd(), 'public', 'Anurag_Pathak_CV.pdf'))) continue;
    expect((await request.get(l)).status(), `link ${l}`).toBe(200);
  }
  expect(errors).toEqual([]);
});

test.describe('accessibility (axe, WCAG 2.1 AA)', () => {
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

  test('/ has no violations', async ({ page }) => {
    await openGame(page);
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(r.violations, JSON.stringify(r.violations, null, 2)).toEqual([]);
  });

  test('/cv has no violations', async ({ page }) => {
    await page.goto('/cv');
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(r.violations, JSON.stringify(r.violations, null, 2)).toEqual([]);
  });

  test('a case page has no violations', async ({ page }) => {
    await page.goto(`/cases/${BOSS_SLUGS.b1}`);
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(r.violations, JSON.stringify(r.violations, null, 2)).toEqual([]);
  });
});

test('SEO: title, description, Open Graph, JSON-LD Person', async ({ page }) => {
  await page.goto('/cv');
  await page.goto('/?play');
  await expect(page).toHaveTitle('Anurag Pathak — Lead QA Engineer | The Tester');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /QA lead with 6\+ years/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\.png$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) || '{}');
  expect(ld['@type']).toBe('Person');
  expect(ld.name).toBe('Anurag Pathak');
});
