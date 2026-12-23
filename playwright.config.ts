import { defineConfig, devices } from '@playwright/test'

const cmsUrl = 'http://localhost:41337'
const siteUrl = 'http://localhost:43000'

export default defineConfig({
  testDir: './test/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL: siteUrl,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node test/fixtures/strapi.mjs',
      url: `${cmsUrl}/api/navigation`,
      env: { PORT: new URL(cmsUrl).port },
      reuseExistingServer: false,
    },
    {
      command: 'npm run generate && npm run preview',
      url: `${siteUrl}/home`,
      env: { PORT: new URL(siteUrl).port, STRAPI_URL: cmsUrl },
      reuseExistingServer: false,
      timeout: 300000,
    },
  ],
})
