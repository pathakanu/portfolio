import { test, expect, devices } from '@playwright/test';
import { openGame, scrollToS, state, trackErrors } from './helpers';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { defaultBrowserType, ...pixel7 } = devices['Pixel 7'];

test.describe('mobile (Pixel 7)', () => {
  test.use(pixel7);

  test('the story runs from start to end', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = trackErrors(page);
    await openGame(page);
    const { S } = await state(page);
    const seen = new Set<string>();
    for (let i = 1; i <= 40; i++) {
      await scrollToS(page, (S * i) / 40);
      seen.add((await state(page)).region);
    }
    for (const id of ['boot', 'screens', 'conveyor', 'signal', 'bridge', 'b1', 'b2', 'b3', 'b4', 'workshop', 'maker', 'arsenal', 'stones', 'quests', 'city', 'final'])
      expect(seen, `visited ${id}`).toContain(id);
    await expect(page.locator('#hud-defects')).toHaveText('DEFECTS CAUGHT: 4');
    await expect(page.locator('#hud-tests')).toHaveText('TESTS 40/40 PASSED');
    await expect(page.getByRole('heading', { name: 'PLAYER 2, READY?' })).toBeInViewport();
    // the final panel fits the screen
    const box = await page.locator('#player2').boundingBox();
    const vw = page.viewportSize()!.width;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(vw + 1);
    expect(errors).toEqual([]);
  });

  test('touch swipe walks the Tester', async ({ page }) => {
    await openGame(page);
    const { holds } = await state(page);
    await scrollToS(page, holds.title[1] + 100);
    const x0 = (await state(page)).x;
    await page.mouse.wheel(0, 1200); // stands in for a swipe: both drive native scroll
    await expect.poll(async () => (await state(page)).x).toBeGreaterThan(x0 + 20);
  });
});
