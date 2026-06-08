import { test, expect } from '@playwright/test';

// One smoke test per Phase 0 surface: the page loads (2xx), a heading renders,
// and we capture a screenshot. baseURL ends in /llm-playbook/, so paths here are
// RELATIVE (no leading slash) — a leading slash would resolve to the origin and
// drop the project subpath, the exact base-path bug this test exists to catch.
const surfaces = [
  { name: 'home', path: '', heading: 'llm-playbook' },
  { name: 'principles', path: 'principles', heading: 'Principles' },
  { name: 'log', path: 'log', heading: 'The Log' },
  { name: 'voices', path: 'voices', heading: 'Voices' },
];

for (const s of surfaces) {
  test(`${s.name} renders`, async ({ page }) => {
    const res = await page.goto(s.path);
    expect(res?.ok(), `${s.path} should return 2xx`).toBeTruthy();
    await expect(
      page.getByRole('heading', { name: s.heading, level: 1 }),
    ).toBeVisible();
    await page.screenshot({ path: `test-results/${s.name}.png`, fullPage: true });
  });
}
