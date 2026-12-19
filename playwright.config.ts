import fs from 'node:fs';
import { chromium, defineConfig, devices } from '@playwright/test';

// 防止本地系统代理截获 127.0.0.1 测试探测请求
delete process.env.http_proxy;
delete process.env.https_proxy;
delete process.env.HTTP_PROXY;
delete process.env.HTTPS_PROXY;
delete process.env.all_proxy;
delete process.env.ALL_PROXY;
process.env.NO_PROXY = '127.0.0.1,localhost';

const systemChrome =
  !fs.existsSync(chromium.executablePath()) && fs.existsSync('/usr/bin/google-chrome')
    ? '/usr/bin/google-chrome'
    : undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:45889',
    trace: 'on-first-retry',
    ...(systemChrome
      ? {
          launchOptions: {
            executablePath: systemChrome,
            args: ['--no-sandbox'],
          },
        }
      : {}),
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npx astro preview --host 127.0.0.1 --port 45889',
    url: 'http://127.0.0.1:45889/',
    reuseExistingServer: false,
    timeout: 60 * 1000,
  },
});
