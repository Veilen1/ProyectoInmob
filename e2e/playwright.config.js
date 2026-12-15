import { defineConfig, devices } from '@playwright/test';

// Puertos dedicados a E2E para no chocar con `npm run dev:frontend` (5173) ni `dev:backend` (3000).
const FRONTEND_URL = 'http://127.0.0.1:5199';
const BACKEND_URL = 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 12_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: FRONTEND_URL,
    locale: 'es-AR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      grepInvert: /@mobile/,
    },
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
      grep: /@mobile/,
    },
  ],
  webServer: [
    {
      command: 'node backend/scripts/dev-demo.js',
      cwd: '..',
      url: `${BACKEND_URL}/api/health`,
      timeout: 120_000,
      reuseExistingServer: false,
      env: {
        PORT: '3100',
        NODE_ENV: 'test',
        JWT_SECRET: 'e2e-secret-atelier-inmobiliario-2026-super-seguro',
        CORS_ORIGINS: `${FRONTEND_URL},http://localhost:5199,http://localhost:5173`,
        CLOUDINARY_CLOUD_NAME: '',
        CLOUDINARY_API_KEY: '',
        CLOUDINARY_API_SECRET: '',
      },
    },
    {
      command: 'npm --prefix frontend run preview -- --host 127.0.0.1 --port 5199 --strictPort',
      cwd: '..',
      url: FRONTEND_URL,
      timeout: 120_000,
      reuseExistingServer: false,
      env: {
        VITE_PROXY_TARGET: BACKEND_URL,
      },
    },
  ],
});
