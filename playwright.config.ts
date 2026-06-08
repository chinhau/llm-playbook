import { defineConfig, devices } from '@playwright/test';

// Smoke test runs against `astro preview` (the BUILT site) so the project-subpath
// base ('/llm-playbook') is exercised the same way it is in production. Running
// against `astro dev` would not catch base-path link bugs.
const BASE = '/llm-playbook';
const PORT = 4321;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    // Trailing slash matters: page.goto('voices') resolves *relative* to this
    // URL. Without it, a leading-slash path would drop the /llm-playbook base.
    baseURL: `http://localhost:${PORT}${BASE}/`,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run preview',
    url: `http://localhost:${PORT}${BASE}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
