import { defineConfig, devices } from '@playwright/test';

const PORT = 4387;
const isCI = Boolean(process.env.CI);
/** Set to test a deployed site instead of the local build. */
const deployedUrl = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: deployedUrl ?? `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'safari', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  ...(!deployedUrl && {
    webServer: {
      command: `npm run preview -- --port ${PORT} --ignore-lock`,
      port: PORT,
      // An unrelated server on this port must fail the run, not be tested by mistake.
      reuseExistingServer: false,
    },
  }),
});
