import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/register/route';

describe('T013 — Registration proxy route forwards dateOfBirth', () => {
  it('forwards dateOfBirth unchanged in the request body to the backend', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      status: 201,
      json: async () => ({
        success: true,
        data: { userId: 'test-id', email: 'test@test.com', firstName: 'Test', lastName: 'User', message: 'Account created successfully' },
        error: null,
        meta: { timestamp: '', version: '1.0' },
      }),
    });
    global.fetch = mockFetch;

    const requestBody = {
      fullName: 'Test User',
      email: 'test@test.com',
      password: 'Str0ng!Pass1',
      confirmPassword: 'Str0ng!Pass1',
      dateOfBirth: '01-15-1990',
    };

    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: { 'Content-Type': 'application/json' },
    });

    await POST(request);

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [, fetchOptions] = mockFetch.mock.calls[0];
    const forwardedBody = JSON.parse(fetchOptions.body as string);
    expect(forwardedBody.dateOfBirth).toBe('01-15-1990');
  });
});
