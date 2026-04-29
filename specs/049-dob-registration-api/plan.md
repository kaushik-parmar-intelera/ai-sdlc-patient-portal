# Implementation Plan: Date of Birth — Registration API Integration

**Branch**: `049-dob-registration-api` | **Date**: 2026-04-29 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/049-dob-registration-api/spec.md`

---

## Summary

Wire the `dateOfBirth` field — already captured by the frontend registration form (spec 047) and already accepted by the backend (spec 045) — through the full integration path. The frontend registration service already includes `dateOfBirth` in the payload and the types/schema are already updated. The remaining work is: verify the proxy route passes the field through, add/update tests covering the DOB field in the registration flow, and run a full end-to-end smoke test to confirm the field is persisted.

**Key finding from code review**: `register.service.ts`, `auth.types.ts`, and `registration.schema.ts` already include `dateOfBirth`. This spec focuses on test coverage, verification, and any gaps in the integration.

---

## Technical Context

**Language/Version**: TypeScript 5 / Node.js 20
**Primary Dependencies**: Next.js 14.2, React 18, axios, sonner, react-hook-form 7, Zod 3.22
**Storage**: N/A (stateless HTTP; DOB persisted by backend — SQL Server via spec 045)
**Testing**: Jest + React Testing Library (unit/integration), Playwright (E2E)
**Target Platform**: Web — Next.js App Router, localhost dev
**Project Type**: Web application (frontend + BFF proxy)
**Performance Goals**: Registration round-trip ≤500ms p95 (unchanged SLA)
**Constraints**: DOB sent as `YYYY-MM-DD` ISO string in payload; backend validates and stores it
**Scale/Scope**: Single registration flow; DOB field addition to existing API integration

---

## Constitution Check

- [x] **Code Quality (Principle I)**: TypeScript strict mode, ESLint enforced
  - Linting tool: ESLint (existing)
  - Code coverage target: 80% for service/payload mapping, 70% for UI

- [x] **Test-Driven (Principle II)**: Tests written before/alongside implementation
  - Testing tool: Jest + React Testing Library + Playwright
  - Unit tests: `register.service.ts` payload mapping (DOB included), Zod schema DOB rules
  - Integration tests: proxy route passes DOB through to backend
  - E2E tests: full registration form submission with DOB field

- [x] **UX Consistency (Principle III)**:
  - No new UI patterns — DOB field already implemented (spec 047)
  - Error toasts follow existing sonner pattern from spec 041
  - WCAG 2.1 AA: DOB field accessibility already implemented (spec 047)

- [x] **Performance (Principle IV)**:
  - No new dependencies; no bundle size impact
  - DOB is a single string field added to existing payload — negligible overhead
  - Registration endpoint SLA unchanged: p95 ≤200ms

**Gate Status**: ✅ PASS

---

## Project Structure

### Documentation (this feature)

```text
specs/049-dob-registration-api/
├── plan.md              ← This file
├── spec.md              ← Feature specification
├── research.md          ← Phase 0: decisions resolved
├── data-model.md        ← Phase 1: payload shape + type changes
├── quickstart.md        ← Phase 1: dev setup + test guide
├── contracts/
│   └── register-dob.md  ← Phase 1: updated registration API contract with DOB
└── tasks.md             ← Phase 2 output (/speckit.tasks — NOT created here)
```

### Source Code — Files to Verify / Update

```text
website/
├── src/
│   ├── types/
│   │   └── auth.types.ts                        ✅ DONE — dateOfBirth: string in RegistrationInput
│   ├── schemas/
│   │   └── registration.schema.ts               ✅ DONE — dateOfBirth Zod field with all rules
│   ├── services/
│   │   └── auth/
│   │       └── register.service.ts              ✅ DONE — dateOfBirth included in payload
│   └── app/
│       └── api/
│           └── auth/
│               └── register/
│                   └── route.ts                 🔍 VERIFY — proxy must pass dateOfBirth through
│
├── tests/
│   ├── unit/
│   │   ├── schemas/
│   │   │   └── registration.schema.test.ts      ✅ DONE (spec 047) — DOB schema tests exist
│   │   └── components/
│   │       └── registration-form.test.tsx       ✅ DONE (spec 047) — DOB field render tests exist
│   └── integration/
│       └── register.service.test.ts             🆕 ADD — DOB payload mapping test
│
└── tests/e2e/
    └── registration-dob.spec.ts                 🆕 ADD — E2E: submit form with DOB → success
```

**Structure Decision**: Single Next.js web app. All changes are additive to existing files. No new source files required — only test additions and proxy verification.

---

## Phase 0: Research — Complete

All unknowns resolved by reviewing existing codebase.

| Decision | Resolution |
|---|---|
| Is `dateOfBirth` already in the service payload? | ✅ Yes — `register.service.ts` already maps `input.dateOfBirth` |
| Is `dateOfBirth` in `RegistrationInput` type? | ✅ Yes — `auth.types.ts` already has `dateOfBirth: string` |
| Is Zod schema updated? | ✅ Yes — `registration.schema.ts` has full DOB validation |
| Does the proxy route pass all fields through? | 🔍 Needs verification — route.ts reads body and forwards verbatim |
| Are DOB-specific service tests written? | ❌ No — `register.service.test.ts` needs DOB payload mapping test |
| Is there an E2E test for DOB in registration? | ❌ No — needs to be added |
| Backend DOB support | ✅ Complete (spec 045) — `POST /api/v1/auth/register` accepts `dateOfBirth` |

---

## Phase 1: Design & Contracts

### Data Model

See [data-model.md](data-model.md).

**Registration payload shape** (current — already correct):
```typescript
{
  fullName: string,       // mapped from firstName + lastName
  email: string,
  password: string,
  confirmPassword: string,
  dateOfBirth: string,    // ISO format YYYY-MM-DD
}
```

**No type changes required** — all types already updated in spec 047.

### API Contract

See [contracts/register-dob.md](contracts/register-dob.md).

The registration endpoint now requires `dateOfBirth` in the request body. The backend (spec 045) validates and persists it. The frontend already sends it.

### Implementation Guide

See [quickstart.md](quickstart.md).

---

## Complexity Tracking

No constitution violations. No complexity justification required. This is a verification + test coverage spec — the core integration is already in place.
