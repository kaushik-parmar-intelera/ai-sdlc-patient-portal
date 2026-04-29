# Quickstart: Date of Birth — Registration API Integration

**Branch**: `049-dob-registration-api` | **Date**: 2026-04-29

---

## Prerequisites

- Backend running: `cd AI-SDLC-Patient-Backend && ./docker-manage.sh dev-start`
- Frontend running: `cd website && npm run dev`
- Backend API available at `http://localhost:8080`

---

## The One Critical Fix

The frontend sends `dateOfBirth` as `YYYY-MM-DD` (ISO format from native HTML date input), but the backend requires `MM-DD-YYYY`. This must be fixed in `register.service.ts`.

### Step 1 — Fix date format conversion in `register.service.ts`

```typescript
// Add this helper above the registerUser function
function formatDobForApi(isoDate: string): string {
  if (!isoDate) return isoDate;
  const [year, month, day] = isoDate.split('-');
  return `${month}-${day}-${year}`;
}

// Update the payload mapping inside registerUser()
const payload = {
  fullName: `${input.firstName} ${input.lastName}`.trim(),
  email: input.email,
  password: input.password,
  confirmPassword: input.confirmPassword,
  dateOfBirth: formatDobForApi(input.dateOfBirth), // ← convert YYYY-MM-DD to MM-DD-YYYY
};
```

---

## Step 2 — Add Service Unit Test (TDD — write first)

File: `website/src/services/auth/__tests__/register.service.test.ts`

```typescript
it('includes dateOfBirth in MM-DD-YYYY format in the API payload', async () => {
  // Arrange
  const mockPost = jest.spyOn(axiosClient, 'post').mockResolvedValueOnce(mockSuccess);
  const input = { ...validInput, dateOfBirth: '1990-01-15' }; // YYYY-MM-DD from form

  // Act
  await registerUser(input);

  // Assert
  expect(mockPost).toHaveBeenCalledWith(
    '/api/auth/register',
    expect.objectContaining({ dateOfBirth: '01-15-1990' }) // MM-DD-YYYY for backend
  );
});

it('returns error toast message when backend rejects DOB format', async () => {
  jest.spyOn(axiosClient, 'post').mockRejectedValueOnce({
    errorCode: 'INVALID_INPUT',
    error: 'dateOfBirth must be in MM-DD-YYYY format',
  });
  const result = await registerUser({ ...validInput, dateOfBirth: 'invalid' });
  expect(isRegistrationError(result)).toBe(true);
});
```

---

## Step 3 — Add E2E Test

File: `website/tests/e2e/registration-dob.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test('registers successfully with a valid date of birth', async ({ page }) => {
  await page.goto('/register');

  await page.fill('[name="firstName"]', 'Jane');
  await page.fill('[name="lastName"]', 'Doe');
  await page.fill('[name="email"]', `jane.${Date.now()}@test.com`);
  await page.fill('[name="medicalId"]', 'MED123');
  await page.fill('[name="dateOfBirth"]', '1990-01-15');
  await page.fill('[name="password"]', 'Str0ng!Pass123');
  await page.fill('[name="confirmPassword"]', 'Str0ng!Pass123');
  await page.check('[name="terms"]');

  await page.click('[type="submit"]');

  await expect(page.locator('[data-sonner-toast]')).toContainText('Account created successfully');
});
```

---

## Step 4 — Run Tests

```bash
# Unit + integration tests
cd website && npm test

# E2E tests (requires backend running)
cd website && npm run test:e2e
```

---

## Step 5 — Manual Smoke Test

1. Start backend: `cd AI-SDLC-Patient-Backend && ./docker-manage.sh dev-start`
2. Start frontend: `cd website && npm run dev`
3. Navigate to `http://localhost:3000/register`
4. Fill in all fields including Date of Birth
5. Submit → expect green toast "Account created successfully!"
6. Verify in backend logs or DB that `dateOfBirth` is persisted

### Test Cases

| Scenario | Expected Result |
|---|---|
| Valid DOB (e.g. 1990-01-15) | ✅ 201 — success toast |
| No DOB | ❌ Zod error inline — "Date of birth is required" |
| Future DOB | ❌ Zod error inline — "Date of birth cannot be in the future" |
| DOB > 200 years ago | ❌ Zod error inline — "Please enter a valid date of birth" |
| Valid DOB but wrong format sent | ❌ 400 from backend — error toast |

---

## Verification Checklist

- [ ] `register.service.ts` converts `YYYY-MM-DD` → `MM-DD-YYYY` before sending
- [ ] Unit test: payload includes `dateOfBirth` in `MM-DD-YYYY` format
- [ ] Unit test: backend DOB error is surfaced as error toast
- [ ] E2E test: full registration with DOB succeeds end-to-end
- [ ] `npm test` passes with zero failures
- [ ] `npm run lint` passes with zero errors
- [ ] Manual smoke test: DOB persisted in backend DB
