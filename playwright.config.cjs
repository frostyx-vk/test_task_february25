const { defineConfig } = require('@playwright/test');
const { existsSync } = require('node:fs');
const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE || (!process.env.CI && existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);
module.exports = defineConfig({
  testDir: './tests/e2e', workers: 1, timeout: 30000,
  use: { baseURL: 'http://127.0.0.1:3055', headless: true, launchOptions: { executablePath }, trace: 'retain-on-failure' },
  webServer: { command: 'node tests/serve-build.cjs', url: 'http://127.0.0.1:3055', reuseExistingServer: false },
});
