const { defineConfig } = require('playwright/test');
// 本機可用 PW_PORT 換埠號（例：工作副本另開一個伺服器）；CI 不設，維持 8766
const PORT = process.env.PW_PORT || '8766';
module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: false,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['json', { outputFile: 'results.json' }], ['html', { open: 'never', outputFolder: 'report' }]],
  use: { baseURL: 'http://127.0.0.1:' + PORT, timezoneId: 'Asia/Taipei', trace: 'retain-on-failure', screenshot: 'only-on-failure', locale: 'zh-TW' },
  webServer: { command: 'python3 -m http.server ' + PORT + ' --bind 127.0.0.1 --directory ' + (process.env.REPO || '..') + '', url: 'http://127.0.0.1:' + PORT + '/index.html', reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    // tests/ 底下的其他層（見 docs/context/測試規範.md L2、L4–L8）
    ...['integration', 'acceptance', 'nonfunctional/security', 'nonfunctional/recovery', 'nonfunctional/performance', 'nonfunctional/stress'].map(d => ({ name: d.replace('nonfunctional/', ''), testDir: '../tests/' + d, use: { viewport: { width: 1440, height: 900 } } })),
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, testMatch: /layout|entry|auth/ },
  ],
});
