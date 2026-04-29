import { test, expect } from '@playwright/test';

test.describe('Registration with Date of Birth', () => {
  test('registers successfully with a valid date of birth', async ({ page }) => {
    await page.goto('/register');

    await page.fill('[name="firstName"]', 'Jane');
    await page.fill('[name="lastName"]', 'Doe');
    await page.fill('[name="email"]', `jane.dob.${Date.now()}@test.com`);
    await page.fill('[name="medicalId"]', 'MED123456');
    await page.fill('[name="dateOfBirth"]', '1990-01-15');
    await page.fill('[name="password"]', 'Str0ng!Pass123');
    await page.fill('[name="confirmPassword"]', 'Str0ng!Pass123');
    await page.check('[name="terms"]');

    await page.click('[type="submit"]');

    await expect(page.locator('[data-sonner-toast]')).toContainText('Account created successfully', { timeout: 10000 });
  });

  test('shows inline error when date of birth is missing', async ({ page }) => {
    await page.goto('/register');

    await page.fill('[name="firstName"]', 'Jane');
    await page.fill('[name="lastName"]', 'Doe');
    await page.fill('[name="email"]', `jane.nodob.${Date.now()}@test.com`);
    await page.fill('[name="medicalId"]', 'MED123456');
    // intentionally skip dateOfBirth
    await page.fill('[name="password"]', 'Str0ng!Pass123');
    await page.fill('[name="confirmPassword"]', 'Str0ng!Pass123');
    await page.check('[name="terms"]');

    await page.click('[type="submit"]');

    await expect(page.locator('text=Date of birth is required')).toBeVisible({ timeout: 5000 });
  });
});
