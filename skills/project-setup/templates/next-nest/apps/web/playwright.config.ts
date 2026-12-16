import { defineConfig, devices } from '@playwright/test';

const WEB_URL = 'http://localhost:3000';
const API_URL = 'http://localhost:4000';
const CI = Boolean(process.env.CI);

/**
 * E2E contra la app completa: levanta la API y la web ya compiladas (turbo corre los builds
 * antes). Necesita Postgres y Redis arriba (`docker compose up -d`) y las migraciones aplicadas.
 * Para usar el Chrome instalado en vez del Chromium de Playwright: PLAYWRIGHT_CHANNEL=chrome.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: WEB_URL, trace: 'on-first-retry' },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: process.env.PLAYWRIGHT_CHANNEL },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter api start:prod',
      url: `${API_URL}/health/ready`,
      reuseExistingServer: !CI,
    },
    { command: 'pnpm start', url: WEB_URL, reuseExistingServer: !CI },
  ],
});
