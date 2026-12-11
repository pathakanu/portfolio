import { test, expect } from '@playwright/test';
import { openGame, scrollToS, state, trackErrors, BOSS_SLUGS } from './helpers';

test.describe('the game', () => {
  test('title screen loads and the preload counter reaches 100%', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Anurag Pathak' })).toBeVisible();
    await expect(page.locator('.t-sub')).toHaveText('LEAD QA ENGINEER · QA AUTOMATION · AI IN QA');
    await expect(page.locator('#t-load')).toContainText('RUNNING TEST SUITE…');
    await expect(page.locator('#t-pct')).toHaveText('100%', { timeout: 20_000 });
    await expect(page.locator('.t-prompt')).toBeVisible();
    await expect(page.locator('#hud-level')).toHaveText('TITLE');
    expect(errors).toEqual([]);
  });

  test('"Skip the game" is the first focusable element', async ({ page }) => {
    await openGame(page);
    await page.keyboard.press('Tab');
    await expect(page.locator('#skip')).toBeFocused();
    await expect(page.locator('#skip')).toHaveAttribute('href', '/cv');
  });

  test('scrolling to the bottom reaches PLAYER 2 with 4 defects caught', async ({ page }) => {
    await openGame(page);
    await expect(page.locator('#hud-defects')).toHaveText('DEFECTS CAUGHT: 0');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('#hud-defects')).toHaveText('DEFECTS CAUGHT: 4');
    await expect(page.locator('#hud-tests')).toHaveText('TESTS 40/40 PASSED');
    await expect(page.locator('#hud-level')).toHaveText('PLAYER 2');
    await expect(page.getByRole('heading', { name: 'PLAYER 2, READY?' })).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:anuragpathak54@gmail.com');
  await expect(page.getByRole('link', { name: 'Call +91-9525500039' })).toHaveAttribute('href', 'tel:+919525500039');
  });

  test('defects are counted one boss at a time', async ({ page }) => {
    await openGame(page);
    const { holds } = await state(page);
    for (const [i, id] of (['b1', 'b2', 'b3', 'b4'] as const).entries()) {
      const [s0, s1] = holds[id];
      await scrollToS(page, s0 + (s1 - s0) * 0.3); // lantern up, defect not yet caught
      await expect(page.locator('#hud-defects')).toHaveText(`DEFECTS CAUGHT: ${i}`);
      await scrollToS(page, s1); // fixed, PASS
      await expect(page.locator('#hud-defects')).toHaveText(`DEFECTS CAUGHT: ${i + 1}`);
    }
  });

  test('→ walks the Tester forward, ← walks back', async ({ page }) => {
    await openGame(page);
    const { holds } = await state(page);
    await scrollToS(page, holds.title[1] + 200); // past the title screen
    const x0 = (await state(page)).x;

    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1200);
    await page.keyboard.up('ArrowRight');
    const x1 = (await state(page)).x;
    expect(x1).toBeGreaterThan(x0 + 10);

    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(600);
    await page.keyboard.up('ArrowLeft');
    const x2 = (await state(page)).x;
    expect(x2).toBeLessThan(x1 - 5);
    await expect(page.locator('#tester')).toHaveClass(/flip/); // facing back
  });

  test('D and A walk too; L toggles the lantern; Space jumps', async ({ page }) => {
    await openGame(page);
    const { holds } = await state(page);
    await scrollToS(page, holds.title[1] + 200);
    const x0 = (await state(page)).x;
    await page.keyboard.down('d');
    await page.waitForTimeout(800);
    await page.keyboard.up('d');
    expect((await state(page)).x).toBeGreaterThan(x0);

    const tester = page.locator('#tester');
    await expect(tester).not.toHaveClass(/dark/);
    await page.keyboard.press('l');
    await expect(tester).toHaveClass(/dark/);
    await page.keyboard.press('l');
    await expect(tester).not.toHaveClass(/dark/);

    await page.keyboard.press('Space');
    await expect(tester).toHaveClass(/jump/);
  });

  test('M toggles sound and the choice is remembered', async ({ page }) => {
    await openGame(page);
    const btn = page.locator('#snd');
    await expect(btn).toHaveText('♪ OFF');
    await page.keyboard.press('m');
    await expect(btn).toHaveText('♪ ON');
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => localStorage.getItem('tt-sound'))).toBe('on');
    await btn.click();
    await expect(btn).toHaveText('♪ OFF');
  });

  for (const [id, slug] of Object.entries(BOSS_SLUGS)) {
    test(`boss ${id}: "Read the full report" opens /cases/${slug}`, async ({ page }) => {
      await openGame(page);
      const link = page.locator(`a[data-report="${slug}"]`);
      await link.focus(); // keyboard focus brings the camera to the boss
      await expect(link).toBeInViewport();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/cases/${slug}$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const h of ['Context', 'What I noticed', 'How I found it', 'Outcome', 'Skills shown']) {
        await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
      }
    });
  }

  test('every inspect object opens and closes its card, with mouse and keyboard', async ({ page }) => {
    test.setTimeout(180_000);
    await openGame(page);
    const hots = page.locator('button.hot');
    const n = await hots.count();
    expect(n).toBeGreaterThanOrEqual(17);
    for (let i = 0; i < n; i++) {
      const hot = hots.nth(i);
      const card = await hot.getAttribute('data-card');
      const dialog = page.locator(`#card-${card}`);

      // keyboard: focus brings it into view, Enter opens, Escape closes, focus comes back
      await hot.focus();
      await expect(hot).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(dialog, `card ${card} opens with Enter`).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(hot).toBeFocused();

      // mouse: click opens, the Close button closes
      await hot.click();
      await expect(dialog, `card ${card} opens with a click`).toBeVisible();
      await dialog.getByRole('button', { name: /close/i }).click();
      await expect(dialog).toBeHidden();
    }
  });

  test('E inspects the nearest object', async ({ page }) => {
    await openGame(page);
    const hot = page.locator('button.hot[data-card="lg-terminal"]');
    const wx = Number(await hot.getAttribute('data-wx'));
    await hot.focus(); // brings the Tester near the terminal
    await expect.poll(async () => Math.abs((await state(page)).x - wx)).toBeLessThan(60);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); // E, not Enter
    await page.keyboard.press('e');
    await expect(page.locator('#card-lg-terminal')).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(1);
  });

  test('NEW GAME+ goes back to the start with every hidden layer showing', async ({ page }) => {
    await openGame(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('#hud-level')).toHaveText('PLAYER 2');
    await page.getByRole('button', { name: 'NEW GAME+' }).click();
    await expect(page.locator('html')).toHaveClass(/ngplus/);
    await expect.poll(async () => (await state(page)).s, { timeout: 10_000 }).toBeLessThan(5);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('opens in Plain Mode with a "Play the game" button', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/cv\?from=motion$/);
    await expect(page.locator('#motion-notice')).toBeVisible();
    const play = page.getByRole('link', { name: /PLAY THE GAME/ }).first();
    await play.click();
    await expect(page).toHaveURL(/\/\?play$/);
    await expect(page.locator('#t-pct')).toHaveText('100%', { timeout: 20_000 });
  });
});
