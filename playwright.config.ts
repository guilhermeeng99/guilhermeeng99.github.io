import { defineConfig, devices } from '@playwright/test';

const PORT = 4412;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isCI = Boolean(process.env.CI);

/**
 * CI installs the bundled Chromium. Locally, PW_CHROMIUM_CHANNEL=chrome reuses the installed
 * Google Chrome when the bundled browser has not been downloaded.
 */
const localChannel = process.env.PW_CHROMIUM_CHANNEL;
const chromium = {
  ...devices['Desktop Chrome'],
  ...(localChannel ? { channel: localChannel } : {}),
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // {platform} keeps darwin and linux baselines apart; only the Linux ones are committed (CI).
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{platform}{ext}',
  // CI must compare against committed baselines, never write missing ones silently.
  updateSnapshots: isCI ? 'none' : 'missing',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.005, animations: 'disabled', caret: 'hide' },
  },
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'smoke-desktop',
      testIgnore: 'visual.spec.ts',
      use: { ...chromium, viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'smoke-mobile',
      testIgnore: 'visual.spec.ts',
      use: {
        ...chromium,
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'visual',
      testMatch: 'visual.spec.ts',
      use: chromium,
    },
  ],
  webServer: {
    // --ignore-lock: Astro allows one preview per project by default, and a dev's own preview on
    // another port would make this one exit early.
    command: `npm run build && npm run preview -- --port ${PORT} --host 127.0.0.1 --ignore-lock`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
