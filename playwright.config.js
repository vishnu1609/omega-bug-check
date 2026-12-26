import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests', fullyParallel: true, retries: 0, timeout: 20_000, forbidOnly: !!process.env.CI, reporter: [['list'], ['html', { open: 'never' }]], outputDir: 'test-results',
  /* a failed test keeps its steps and pictures, to open from the report */
  use: { trace: 'retain-on-failure', baseURL: 'http://127.0.0.1:4810/omega-bug-check/', viewport: { width: 390, height: 844 } },
  projects: ['chromium', 'webkit', 'firefox'].map(name => ({ name, use: { browserName: name, ...name === 'firefox' && { launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } } } } })),
  webServer: { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:4810/omega-bug-check/' },
});
