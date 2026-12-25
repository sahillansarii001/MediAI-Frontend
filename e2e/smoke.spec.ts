import { test, expect } from '@playwright/test';

const PATIENT = { email: 'e2ep@test.local', password: 'E2ePass@123' };
const ADMIN = { email: 'e2ea@test.local', password: 'E2ePass@123' };

test('landing page loads for a guest', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Healthcare, without disconnection' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Register' }).first()).toBeVisible();
});

test('unauthenticated patient dashboard redirects to login', async ({ page }) => {
    await page.goto('/patient/dashboard');
    await expect(page).toHaveURL(/\/auth\/login/);
});

test('patient login sets an httpOnly refresh cookie and opens the patient dashboard', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email').fill(PATIENT.email);
    await page.getByLabel('Password', { exact: true }).fill(PATIENT.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/patient\/dashboard/);

    const cookies = await page.context().cookies();
    const refresh = cookies.find((c) => c.name === 'mediai_refresh');
    expect(refresh).toBeTruthy();
    expect(refresh?.httpOnly).toBe(true);
    expect(refresh?.sameSite).toBe('Strict');

    const storage = await page.evaluate(() => ({
        localToken: localStorage.getItem('token'),
        sessionToken: sessionStorage.getItem('token'),
        localRefresh: localStorage.getItem('refreshToken'),
        sessionRefresh: sessionStorage.getItem('refreshToken'),
    }));
    expect(storage.localToken || storage.sessionToken).toBeTruthy();
    expect(storage.localRefresh).toBeNull();
    expect(storage.sessionRefresh).toBeNull();
});

test('admin login opens the admin dashboard', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), 'admin sidebar is a desktop layout');
    await page.goto('/auth/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Password', { exact: true }).fill(ADMIN.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText('Admin').first()).toBeVisible();
});

test('forgot password page accepts a known email', async ({ page }) => {
    await page.goto('/auth/forgot-password');
    await page.getByLabel('Email address').fill(PATIENT.email);
    await page.getByRole('button', { name: 'Send Reset Link' }).click();
    await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
    await expect(page.getByText(PATIENT.email)).toBeVisible();
});
