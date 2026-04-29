# API Contract: Registration with Date of Birth

**Branch**: `049-dob-registration-api` | **Date**: 2026-04-29
**Upstream contract**: `specs/045-backend-dob-apis/contracts/register.md`

---

## Endpoint

**Method**: `POST`
**Frontend proxy**: `/api/auth/register` (Next.js BFF)
**Backend**: `POST http://localhost:8080/api/v1/auth/register`

---

## Request Payload (sent by frontend service)

```json
{
  "fullName": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "Str0ng!Pass",
  "confirmPassword": "Str0ng!Pass",
  "dateOfBirth": "01-15-1990"
}
```

> ⚠️ **Format note**: The frontend form captures `dateOfBirth` as `YYYY-MM-DD` (native HTML date input). The `register.service.ts` MUST convert it to `MM-DD-YYYY` before sending to the backend.

### Field Definitions

| Field | Source | Format sent to API |
|---|---|---|
| `fullName` | `firstName + " " + lastName` | string |
| `email` | form field | string |
| `password` | form field | string |
| `confirmPassword` | form field | string |
| `dateOfBirth` | form field (YYYY-MM-DD) → converted | MM-DD-YYYY |

---

## Success Response — HTTP 201

```json
{
  "success": true,
  "data": {
    "userId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "email": "jane.doe@example.com",
    "firstName": "Jane",
    "lastName": "Doe",
    "message": "Account created successfully"
  },
  "error": null,
  "meta": {
    "timestamp": "2026-04-29T10:00:00Z",
    "version": "1.0"
  }
}
```

**Frontend behaviour**: Show `toast.success("Account created successfully!")` and redirect to `/login`.

---

## Error Responses

### DOB Validation Error — HTTP 400

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "INVALID_INPUT",
    "message": "dateOfBirth must be in MM-DD-YYYY format"
  },
  "meta": { "timestamp": "...", "version": "1.0" }
}
```

**Frontend behaviour**: Show `toast.error(error.message)`.

### DOB Scenarios

| Scenario | HTTP | Error message |
|---|---|---|
| Missing DOB | 400 | `"dateOfBirth is required"` |
| Wrong format | 400 | `"dateOfBirth must be in MM-DD-YYYY format"` |
| Future date | 400 | `"dateOfBirth must be a past date"` |
| Over 200 years | 400 | `"dateOfBirth must be within the last 200 years"` |

### Email Conflict — HTTP 409

```json
{
  "success": false,
  "error": { "code": "EMAIL_EXISTS", "message": "Email already registered" }
}
```

**Frontend behaviour**: Show `toast.error("This email is already registered. Please sign in.")`.

### Network Error — HTTP 503

**Frontend behaviour**: Show `toast.error("Network error. Please check your connection.")`.

---

## Format Conversion Reference

```typescript
// Input from HTML date input: "1990-01-15" (YYYY-MM-DD)
// Required by backend:        "01-15-1990" (MM-DD-YYYY)

function formatDobForApi(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${month}-${day}-${year}`;
}
```
