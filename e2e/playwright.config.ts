import { defineConfig } from '@playwright/test'
// Needs the rest of the stack running first (start.bat / start.sh): backend 4000, gateway 8001, eta 8002, stubs 4001. Only the frontend is started here.
export default defineConfig({
  testDir: './tests', timeout: 90_000, reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:8443', screenshot: 'on', trace: 'retain-on-failure' },
  webServer: { command: 'pnpm dev', cwd: '../frontend', port: 8443, reuseExistingServer: true, timeout: 120_000 },
})
