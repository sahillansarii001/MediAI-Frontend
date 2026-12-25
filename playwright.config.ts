import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '../MediAi_Backend');

export default defineConfig({
    testDir: './e2e',
    timeout: 45_000,
    expect: { timeout: 10_000 },
    fullyParallel: false,
    workers: 1,
    reporter: [['list']],
    use: {
        baseURL: 'http://localhost:3100',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
    ],
    webServer: [
        {
            command: 'node --import tsx scripts/e2e-start.ts',
            cwd: backendDir,
            url: 'http://127.0.0.1:5100/api/doctors',
            reuseExistingServer: false,
            timeout: 60_000,
        },
        {
            command: 'node scripts/start-e2e.mjs',
            cwd: __dirname,
            url: 'http://localhost:3100',
            reuseExistingServer: false,
            timeout: 120_000,
        },
    ],
});
