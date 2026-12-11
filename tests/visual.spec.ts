import { test, expect } from '@playwright/test';
import { openGame, scrollToS, state } from './helpers';

// Snapshots are taken with CSS/SMIL animations frozen and the effects canvas (speed lines, confetti) hidden,
// so they only change when the art or layout changes.
test.describe('visual snapshots', () => {
  test.beforeEach(async ({ page }) => {
    await openGame(page);
    // the effects canvas (speed lines, confetti) is random: keep it out of every snapshot
    await page.addStyleTag({ content: '#fx { visibility: hidden !important; }' });
    await page.evaluate(() => document.querySelectorAll('svg').forEach((s) => s.pauseAnimations?.()));
  });

  const shot = { animations: 'disabled' as const, style: '#fx { visibility: hidden !important; }' };

  test('title screen', async ({ page }) => {
    await expect(page).toHaveScreenshot('title.png', shot);
  });

  test('boss 1 mid-reveal', async ({ page }) => {
    const { holds } = await state(page);
    const [s0, s1] = holds.b1;
    await scrollToS(page, s0 + (s1 - s0) * 0.58); // lantern raised, hidden layer open, P1 tag up
    await expect(page.locator('#hud-level')).toHaveText('BOSS 1 · THE HOLLOW BRIDGE');
    await page.evaluate(() => document.querySelectorAll('svg').forEach((s) => s.pauseAnimations?.()));
    await expect(page).toHaveScreenshot('boss1-reveal.png', shot);
  });

  test('PLAYER 2', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('#hud-level')).toHaveText('PLAYER 2');
    // wait for the run in to finish: no lean, no speed lines
    await expect(page.locator('#tester')).not.toHaveClass(/\brun\b|\bfast\b/, { timeout: 10_000 });
    await page.waitForTimeout(400);
    await expect(page).toHaveScreenshot('player2.png', shot);
  });
});
