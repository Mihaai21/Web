import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.js',
  timeout: 60_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5273',
    channel: 'msedge',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'node src/seed.js && node src/index.js',
      cwd: '../server',
      url: 'http://localhost:3101/api/health',
      timeout: 120_000,
      env: {
        PORT: '3101',
        DB_FILE: 'e2e.sqlite',
        JWT_SECRET: 'secret-folosit-doar-la-teste',
        ANALYST_PASSWORD: 'analist-e2e',
        ADMIN_PASSWORD: 'admin-e2e',
        EXCHANGE_URL: 'http://localhost:4999/rates/EUR',
      },
    },
    {
      command: 'npx vite build && npx vite preview --port 5273 --strictPort',
      url: 'http://localhost:5273',
      env: { API_URL: 'http://localhost:3101' },
    },
  ],
});
