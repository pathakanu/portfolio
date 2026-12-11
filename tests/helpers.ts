import { expect, type Page } from '@playwright/test';

export interface TesterState {
  x: number;
  s: number;
  S: number;
  region: string;
  holds: Record<string, [number, number]>;
}

export const state = (page: Page) => page.evaluate(() => (window as unknown as { __tester: () => TesterState }).__tester());

/** Open the game and wait for the real preload to finish. */
export async function openGame(page: Page) {
  await page.goto('/');
  await expect(page.locator('#t-pct')).toHaveText('100%', { timeout: 20_000 });
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
}

/** Jump the story to a scroll position and let the scrubbed timeline settle. */
export async function scrollToS(page: Page, s: number) {
  await page.evaluate((y) => window.scrollTo(0, y), s);
  await expect.poll(async () => Math.abs((await state(page)).s - s), { timeout: 5_000 }).toBeLessThan(2);
}

/** Collect console errors and uncaught exceptions for the life of the page. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

export const BOSS_SLUGS = {
  b1: 'the-hollow-bridge',
  b2: 'the-bell-that-never-stops',
  b3: 'the-curtain',
  b4: 'two-machines-one-rope',
} as const;

export const CV_SECTIONS = [
  'about',
  'experience',
  'defects',
  'ai',
  'skills',
  'how-i-test',
  'projects',
  'beyond',
  'education',
  'contact',
];
