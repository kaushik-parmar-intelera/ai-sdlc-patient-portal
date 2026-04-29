# Data Model: Date of Birth — Registration API Integration

**Branch**: `049-dob-registration-api` | **Date**: 2026-04-29

---

## Overview

This feature does not introduce new entities or database changes. The data model changes are confined to the frontend payload mapping layer — specifically, the date format conversion required between the frontend (`YYYY-MM-DD` from native HTML date input) and the backend (`MM-DD-YYYY` as per the API contract).

---

## Registration Payload

### Current State (broken integration)

The frontend sends `dateOfBirth` in `YYYY-MM-DD` format (ISO 8601 — native HTML `<input type="date">` output):

```typescript
// register.service.ts — current payload
{
  fullName: "Jane Doe",
  email: "jane.doe@example.com",
  password: "Str0ng!Pass",
  confirmPassword: "Str0ng!Pass",
  dateOfBirth: "1990-01-15"   // ← YYYY-MM-DD (ISO) — backend rejects this
}
```

The backend expects `MM-DD-YYYY`:

```json
{
  "fullName": "Jane Doe",
  "email": "jane.doe@example.com",
  "password": "Str0ng!Pass",
  "confirmPassword": "Str0ng!Pass",
  "dateOfBirth": "01-15-1990"   // ← MM-DD-YYYY — what backend requires
}
```

### Required Fix

The `register.service.ts` must convert `dateOfBirth` from `YYYY-MM-DD` to `MM-DD-YYYY` before sending the payload.

**Conversion logic**:
```typescript
// Input:  "1990-01-15" (YYYY-MM-DD)
// Output: "01-15-1990" (MM-DD-YYYY)
function formatDobForApi(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${month}-${day}-${year}`;
}
```

### Target State (correct integration)

```typescript
// register.service.ts — corrected payload
const payload = {
  fullName: `${input.firstName} ${input.lastName}`.trim(),
  email: input.email,
  password: input.password,
  confirmPassword: input.confirmPassword,
  dateOfBirth: formatDobForApi(input.dateOfBirth), // "01-15-1990"
};
```

---

## Type Definitions (no changes required)

All types are already correct from spec 047:

```typescript
// auth.types.ts — RegistrationInput (already correct)
export interface RegistrationInput {
  firstName: string;
  lastName: string;
  email: string;
  medicalId: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
  dateOfBirth: string;  // stored as YYYY-MM-DD internally; converted to MM-DD-YYYY for API
}
```

---

## Zod Schema (no changes required)

The existing Zod schema in `registration.schema.ts` validates `dateOfBirth` as a string with:
- Required (non-empty)
- Valid date
- Not in the future
- Not more than 200 years ago

The schema stores the value as `YYYY-MM-DD` (native HTML date input format). The format conversion happens in the service layer, not the schema.

---

## Proxy Route (no changes required)

`website/src/app/api/auth/register/route.ts` forwards the full request body verbatim to the backend. Since the service layer handles the format conversion before calling the proxy, no changes are needed here.

---

## Entity Relationships

```
RegistrationForm (UI)
  └─ dateOfBirth: string (YYYY-MM-DD from <input type="date">)
       │
       ▼ formatDobForApi()
  register.service.ts payload
  └─ dateOfBirth: string (MM-DD-YYYY for backend)
       │
       ▼ POST /api/auth/register (proxy)
       │
       ▼ POST /api/v1/auth/register (backend)
  User.DateOfBirth (DateOnly, SQL Server)
```
