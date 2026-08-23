module.exports = {
  testDir: 'tests',
  timeout: 60_000,
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/en',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'e2e-tests',
      use: {
        browserName: 'chromium',
        headless: true,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
        actionTimeout: 10_000,
        navigationTimeout: 30_000,
      },
    },
  ],
};
