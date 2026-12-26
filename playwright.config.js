import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests', fullyParallel: true, retries: 0, timeout: 20_000, reporter: [['list']], outputDir: 'test-results',
  use: { baseURL: 'http://127.0.0.1:4810/omega-bug-check/', viewport: { width: 390, height: 844 } },
  webServer: { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:4810/omega-bug-check/' },
});
