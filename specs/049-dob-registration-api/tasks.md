# Tasks: Date of Birth — Registration API Integration

**Input**: Design documents from `/specs/049-dob-registration-api/`
**Branch**: `049-dob-registration-api`
**Prerequisites**: plan.md ✓ spec.md ✓ research.md ✓ data-model.md ✓ contracts/ ✓ quickstart.md ✓

**Constitution Check**: All tasks MUST adhere to `.specify/memory/constitution.md`:
- Principle I (Code Quality): TypeScript strict, ESLint, ≥80% business logic coverage
- Principle II (TDD): Tests written FIRST (Red-Green-Refactor) — NON-NEGOTIABLE
- Principle III (UX): Existing Clinical Curator design system preserved; no regressions
- Principle IV (Performance): Registration round-trip ≤500ms p95 maintained

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: No new dependencies needed — all packages already installed. Verify environment is ready.

- [x] T001 Verify backend is running and `POST /api/v1/auth/register` accepts `dateOfBirth` by running `curl -X POST http://localhost:8080/api/v1/auth/register -H "Content-Type: application/json" -d '{"fullName":"Test","email":"test@test.com","password":"Str0ng!Pass1","confirmPassword":"Str0ng!Pass1","dateOfBirth":"01-15-1990"}'`
- [x] T002 [P] Confirm `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080` is set in `website/.env.local`

**Checkpoint**: Backend accepts DOB; environment configured

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Fix the critical date format mismatch before any story can be tested end-to-end.

⚠️ **CRITICAL**: US1 and US2 cannot be verified until this fix is in place.

- [x] T003 Add `formatDobForApi` helper function to `website/src/services/auth/register.service.ts` — converts `YYYY-MM-DD` (HTML date input) to `MM-DD-YYYY` (backend format): `const [year, month, day] = isoDate.split('-'); return \`${month}-${day}-${year}\``
- [x] T004 Update the payload mapping in `registerUser()` in `website/src/services/auth/register.service.ts` to use `dateOfBirth: formatDobForApi(input.dateOfBirth)` instead of `dateOfBirth: input.dateOfBirth`

**Checkpoint**: Service now sends `dateOfBirth` in `MM-DD-YYYY` format — integration gap closed

---

## Phase 3: User Story 1 — Submit Registration with Date of Birth (Priority: P1) 🎯 MVP

**Goal**: Full end-to-end registration with DOB — form → service → proxy → backend → success toast

**Independent Test**: Submit the registration form with a valid DOB and verify HTTP 201 is returned and a success toast appears. Submit without DOB and verify inline Zod error. Submit with future DOB and verify inline Zod error.

### Tests for User Story 1 (write FIRST — must FAIL before T009) ⚠️

- [x] T005 [P] [US1] Write unit test: `formatDobForApi('1990-01-15')` returns `'01-15-1990'` in `website/src/services/auth/__tests__/register.service.test.ts`
- [x] T006 [P] [US1] Write unit test: `registerUser()` payload includes `dateOfBirth` in `MM-DD-YYYY` format (spy on `axiosClient.post` and assert payload shape) in `website/src/services/auth/__tests__/register.service.test.ts`
- [x] T007 [P] [US1] Write unit test: when backend returns `INVALID_INPUT` for DOB, `registerUser()` returns a `RegistrationError` with the backend message in `website/src/services/auth/__tests__/register.service.test.ts`
- [x] T008 [P] [US1] Write E2E test: fill registration form with valid DOB → submit → assert success toast appears in `website/tests/e2e/registration-dob.spec.ts`

### Implementation for User Story 1

- [x] T009 [US1] Verify T005–T007 tests now pass (green) after T003–T004 foundational fix
- [x] T010 [US1] Verify proxy route `website/src/app/api/auth/register/route.ts` forwards full body verbatim (no field filtering) — read-only check, no code change expected
- [x] T011 [US1] Run E2E test T008 against live backend — confirm it passes green

**Checkpoint**: Registration with DOB works end-to-end; service tests green; E2E green

---

## Phase 4: User Story 2 — Frontend Payload Includes DOB (Priority: P1)

**Goal**: Confirm the outgoing HTTP request always includes `dateOfBirth` in the correct format

**Independent Test**: Inspect the network request payload when the registration form is submitted — `dateOfBirth` must be present as `MM-DD-YYYY`.

### Tests for User Story 2 (write FIRST — must FAIL before T015) ⚠️

- [x] T012 [P] [US2] Write unit test: `registerUser()` called with `dateOfBirth: ''` (empty string) returns a `RegistrationError` without making an API call (Zod prevents submission) in `website/src/services/auth/__tests__/register.service.test.ts`
- [x] T013 [P] [US2] Write integration test: `POST /api/auth/register` proxy route receives a body with `dateOfBirth` and forwards it unchanged to the backend in `website/src/app/api/auth/register/__tests__/route.test.ts`
- [x] T014 [P] [US2] Write component test: submitting the registration form with a valid DOB calls `registerUser` with `dateOfBirth` matching the entered value in `website/src/components/molecules/__tests__/registration-form.test.tsx`

### Implementation for User Story 2

- [x] T015 [US2] Verify T012–T014 tests pass green (no implementation changes expected — tests validate existing wiring)
- [x] T016 [US2] If T013 proxy test fails: inspect `route.ts` and confirm body is forwarded as `JSON.stringify(body)` without field filtering — fix if needed

**Checkpoint**: Payload mapping fully tested; proxy pass-through confirmed

---

## Phase 5: User Story 3 — End-to-End Validation Consistency (Priority: P2)

**Goal**: Confirm frontend Zod rules and backend validation rules are consistent — same constraints enforced at both layers

**Independent Test**: Send raw API requests directly to the backend with invalid DOB values and verify the same rules are enforced as the frontend Zod schema.

### Tests for User Story 3 (write FIRST — must FAIL before T020) ⚠️

- [x] T017 [P] [US3] Write integration test: direct `POST /api/v1/auth/register` with missing `dateOfBirth` returns 400 `INVALID_INPUT` in `website/tests/integration/registration-dob-validation.test.ts`
- [x] T018 [P] [US3] Write integration test: direct `POST /api/v1/auth/register` with future `dateOfBirth` (e.g. `"12-31-2099"`) returns 400 `INVALID_INPUT` in `website/tests/integration/registration-dob-validation.test.ts`
- [x] T019 [P] [US3] Write integration test: direct `POST /api/v1/auth/register` with DOB over 200 years ago returns 400 `INVALID_INPUT` in `website/tests/integration/registration-dob-validation.test.ts`

### Implementation for User Story 3

- [x] T020 [US3] Run T017–T019 integration tests against live backend — confirm all pass green
- [x] T021 [US3] Document any discrepancy found between frontend Zod rules and backend validation in `specs/049-dob-registration-api/research.md` (update if needed)

**Checkpoint**: Validation consistency confirmed at both layers

---

## Phase 6: Polish & Quality Assurance

**Purpose**: Cross-cutting quality gates, regression check, and cleanup

- [x] T022 [P] Run full test suite `npm test` in `website/` — confirm all existing tests still pass (regression check for login flow and existing registration tests)
- [x] T023 [P] Run `npm run lint` in `website/` — confirm zero ESLint errors on all modified files
- [x] T024 [P] Run `npm run typecheck` in `website/` — confirm zero TypeScript errors
- [x] T025 Manual smoke test: start dev server + backend; submit registration form with valid DOB → 201 success toast; submit without DOB → inline Zod error; submit with future DOB → inline Zod error; submit with DOB > 200 years → inline Zod error
- [x] T026 [P] Verify code coverage ≥80% for `register.service.ts` business logic (format conversion + payload mapping)
- [x] T027 [P] Verify cyclomatic complexity ≤5 for `formatDobForApi` and updated `registerUser` payload section
- [x] T028 Confirm no regressions on existing registration flow (fullName, email, password, confirmPassword) by running existing registration tests

**Checkpoint**: Feature complete, tested, lint-clean, and ready for PR

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup — verify environment)
  └─ Phase 2 (Foundational — fix date format)  ← BLOCKS US1 and US2 end-to-end
       ├─ Phase 3 (US1 — full E2E flow)
       ├─ Phase 4 (US2 — payload mapping tests)
       └─ Phase 5 (US3 — validation consistency)  ← independent of US1/US2
Phase 6 (Polish) ← after all user stories complete
```

### User Story Dependencies

- **US1** (Phase 3): Depends on Phase 2 (format fix). Core E2E flow.
- **US2** (Phase 4): Depends on Phase 2 (format fix). Payload mapping tests — can run in parallel with US1.
- **US3** (Phase 5): Independent of US1/US2. Validation consistency tests against backend directly.

### Parallel Opportunities

**Phase 1**: T001 and T002 run in parallel
**Phase 2**: T003 → T004 sequential (same file)
**Phase 3 tests**: T005, T006, T007, T008 run in parallel
**Phase 4 tests**: T012, T013, T014 run in parallel
**Phase 5 tests**: T017, T018, T019 run in parallel
**Phase 6**: T022, T023, T024, T026, T027 all run in parallel

---

## Implementation Strategy

### MVP: Phase 1 + Phase 2 + Phase 3 (US1)

The critical path is:
1. Verify backend is ready (T001–T002)
2. Fix the date format conversion (T003–T004) — **this is the only code change**
3. Write and pass service unit tests (T005–T009)
4. Run E2E test (T008, T011)

**Total code changes**: 2 lines in `register.service.ts` + new `formatDobForApi` helper

### Task Count Summary

| Phase | Tasks | Parallelizable |
|---|---|---|
| Phase 1 — Setup | 2 | 1 |
| Phase 2 — Foundational | 2 | 0 |
| Phase 3 — US1 E2E Flow | 7 | 4 (tests) |
| Phase 4 — US2 Payload Tests | 5 | 3 (tests) |
| Phase 5 — US3 Validation | 5 | 3 (tests) |
| Phase 6 — Polish | 7 | 5 |
| **Total** | **28** | **16** |

---

## Notes

- The **only source code change** is in `register.service.ts` (T003–T004) — everything else is tests and verification
- `formatDobForApi` should be a pure function — easy to unit test
- Do NOT modify `registration.schema.ts` — Zod stores `YYYY-MM-DD` internally; conversion is a service concern
- Do NOT modify `auth.types.ts` — `dateOfBirth: string` is correct; format is a runtime concern
- Do NOT modify the proxy route — it already passes the full body verbatim
- Commit after Phase 2 (the fix) and after each phase's tests go green
- Use branch `049-dob-registration-api` throughout
