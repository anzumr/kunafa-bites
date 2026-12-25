import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e', timeout: 40_000, fullyParallel: true, workers: 3, reporter: 'list',
  use: { baseURL: 'http://localhost:4331', viewport: { width: 1280, height: 800 }, trace: 'off' },
  webServer: { command: 'npx astro preview --ignore-lock --port 4331', url: 'http://localhost:4331', reuseExistingServer: true },
});
