/**
 * T017–T019 — Backend DOB validation consistency
 *
 * These are live integration tests that call the real backend at http://localhost:8080.
 * They verify that the backend enforces the same DOB constraints as the frontend Zod schema.
 *
 * Run against a live backend: npm test -- --testPathPattern=registration-dob-validation
 */

const BASE_URL = 'http://localhost:8080';

/** Shared valid base payload — only dateOfBirth varies per test */
const validBase = {
  fullName: 'Test User',
  email: `dob.validation.${Date.now()}@test.com`,
  password: 'Str0ng!Pass1',
  confirmPassword: 'Str0ng!Pass1',
};

async function postRegister(body: Record<string, unknown>): Promise<Response> {
  return fetch(`${BASE_URL}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('T017-T019 — Backend DOB validation consistency', () => {
  // T017: missing dateOfBirth → 400 INVALID_INPUT
  it('T017: returns 400 INVALID_INPUT when dateOfBirth is missing', async () => {
    // Omit dateOfBirth entirely
    const { ...bodyWithoutDob } = validBase;
    const response = await postRegister(bodyWithoutDob);

    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.success).toBe(false);
    expect(json.error?.code).toBe('INVALID_INPUT');
  });

  // T018: future dateOfBirth → 400 INVALID_INPUT
  it('T018: returns 400 INVALID_INPUT when dateOfBirth is a future date', async () => {
    const response = await postRegister({
      ...validBase,
      // Use a unique email so this request doesn't collide with T017
      email: `dob.future.${Date.now()}@test.com`,
      dateOfBirth: '12-31-2099', // MM-DD-YYYY format expected by backend
    });

    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.success).toBe(false);
    expect(json.error?.code).toBe('INVALID_INPUT');
  });

  // T019: DOB over 200 years ago → 400 INVALID_INPUT
  it('T019: returns 400 INVALID_INPUT when dateOfBirth is over 200 years ago', async () => {
    // Pick a date well beyond the 200-year limit (e.g. 01-01-1800)
    const response = await postRegister({
      ...validBase,
      email: `dob.ancient.${Date.now()}@test.com`,
      dateOfBirth: '01-01-1800', // MM-DD-YYYY format expected by backend
    });

    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json.success).toBe(false);
    expect(json.error?.code).toBe('INVALID_INPUT');
  });
});
