# Research: Date of Birth — Registration API Integration

**Branch**: `049-dob-registration-api` | **Date**: 2026-04-29

---

## Summary

All unknowns were resolved by reviewing the existing codebase. No external research was required. The integration is largely already in place from specs 041, 045, and 047.

---

## Decision Log

### 1. Frontend Service Payload

**Decision**: `register.service.ts` already maps `input.dateOfBirth` into the API payload.

**Rationale**: Spec 047 updated the `RegistrationInput` type and the service was updated accordingly. No changes needed.

**Alternatives considered**: Rewriting the service — rejected, unnecessary.

---

### 2. TypeScript Types

**Decision**: `auth.types.ts` already includes `dateOfBirth: string` in `RegistrationInput`.

**Rationale**: Added as part of spec 047 frontend DOB implementation.

**Alternatives considered**: None — already correct.

---

### 3. Zod Schema Validation

**Decision**: `registration.schema.ts` already includes full DOB validation (required, no future dates, max 200 years).

**Rationale**: Implemented in spec 047. Rules match backend validation from spec 045.

**Alternatives considered**: None — already correct.

---

### 4. Proxy Route (Next.js BFF)

**Decision**: The proxy route at `website/src/app/api/auth/register/route.ts` reads the request body and forwards it verbatim to the backend. Since `dateOfBirth` is now part of the payload, it will be forwarded automatically.

**Rationale**: The proxy was designed to be a transparent pass-through (spec 041). No changes needed as long as the body is not filtered.

**Verification required**: Confirm the route does not destructure or whitelist specific fields — it must forward the full body.

---

### 5. Test Coverage Gaps

**Decision**: Two test gaps identified:
1. `register.service.ts` — no test asserting `dateOfBirth` is included in the outgoing payload
2. No E2E test covering the full registration flow with DOB

**Rationale**: Spec 047 added unit tests for the schema and form component, but did not add service-level payload mapping tests or E2E tests for the API integration path.

**Action**: Add these tests as part of this spec's tasks.

---

### 6. Date Format

**Decision**: `dateOfBirth` is sent as `YYYY-MM-DD` (ISO 8601) in the API payload. The native HTML `<input type="date">` returns values in this format natively.

**Rationale**: ISO format is the standard for API payloads. The backend (spec 045) accepts MM-DD-YYYY but the frontend sends YYYY-MM-DD — this needs to be verified against the backend contract.

**Verification required**: Confirm the backend accepts `YYYY-MM-DD` or if it requires `MM-DD-YYYY`. See contracts/register-dob.md.

---

### 7. Backend Readiness

**Decision**: The backend registration endpoint already accepts and validates `dateOfBirth` (spec 045 — complete).

**Rationale**: Spec 045 added the DOB field to the `RegistrationRequest` DTO, validator, service, and database migration.

**Alternatives considered**: None — backend is ready.

---

## Decision 8: Frontend vs Backend Validation Consistency

**Date**: 2026-04-29  
**Task**: T021

### Rules Compared

| Rule | Frontend (Zod — `registration.schema.ts`) | Backend (contract — `specs/045-backend-dob-apis/contracts/register.md`) |
|---|---|---|
| Required | ✅ `min(1, 'Date of birth is required')` | ✅ Required field |
| Format | Accepts any parseable string (ISO `YYYY-MM-DD` from HTML date input) | Requires `MM-DD-YYYY` |
| Future date | ✅ Rejects future dates (`date <= new Date()`) | ✅ Rejects future dates |
| Today's date | ⚠️ **Allows today** (`date <= new Date()` — today passes) | ⚠️ **Rejects today** (`"dateOfBirth must be a past date"` — strictly past) |
| Max age (200 years) | ✅ Rejects dates older than 200 years from today | ✅ Rejects dates older than 200 years |

### Discrepancies Found

#### Discrepancy 1 — Today's Date (Boundary Condition) ⚠️

**Severity**: Low — edge case, unlikely in practice for a date of birth field

- **Frontend**: `date <= new Date()` — today's date passes validation (the `<=` comparison allows equality)
- **Backend**: `"dateOfBirth must be a past date"` — today's date is explicitly rejected (strictly past)

**Impact**: A user born today could submit the form successfully (frontend passes), but the backend would return a 400 `INVALID_INPUT` error. The user would see a generic API error rather than an inline Zod validation message.

**Action needed**: Yes — the frontend Zod rule should be tightened to `date < today` (strictly less than) to match the backend's "strictly past" rule. This prevents the frontend from accepting a value the backend will reject, and ensures the user sees a clear inline error message rather than a server error.

**Recommended fix** (in `registration.schema.ts`):
```typescript
// Current (allows today):
.refine((val) => {
  const date = new Date(val);
  return date <= new Date();
}, 'Date of birth cannot be in the future')

// Fixed (strictly past — matches backend):
.refine((val) => {
  const date = new Date(val);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}, 'Date of birth must be a past date')
```

#### Discrepancy 2 — Date Format (Handled at Service Layer, Not a Gap)

- **Frontend Zod**: Validates the raw HTML date input value (`YYYY-MM-DD` from `<input type="date">`)
- **Backend**: Requires `MM-DD-YYYY`

**Status**: Not a validation gap. The `formatDobForApi` helper added in T003–T004 converts `YYYY-MM-DD` → `MM-DD-YYYY` before the API call. The Zod schema correctly validates the user-facing format; the service layer handles the format translation. No action needed here.

### Rules That Match

- **Required**: Both layers enforce presence.
- **Future date rejection**: Both layers reject future dates (with the boundary caveat above).
- **200-year maximum age**: Both layers reject dates more than 200 years in the past. The frontend uses a rolling `today - 200 years` threshold, which is semantically equivalent to the backend's "within last 200 years" rule.

### Summary

| | Status |
|---|---|
| Rules that match | Required, future date rejection, 200-year max age |
| Discrepancies | Today's date: frontend allows, backend rejects |
| Action needed | Yes — tighten frontend `<=` to `< today` (strictly past) to match backend |

The format difference (`YYYY-MM-DD` vs `MM-DD-YYYY`) is intentional and handled by the service layer — it is not a validation inconsistency.
