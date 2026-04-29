# Feature Specification: Date of Birth — Registration API Integration

**Feature Branch**: `049-dob-registration-api`
**Created**: 2026-04-29
**Status**: Draft
**Input**: User description: "Integrate Date of Birth field into the registration API — the frontend registration form now captures DOB and it needs to be sent to the backend POST /api/v1/auth/register endpoint, validated, and persisted."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Submit Registration with Date of Birth (Priority: P1)

A new patient fills in the registration form — which now includes a Date of Birth field — and submits it. The frontend sends the DOB alongside the existing registration fields to the backend. The backend validates the DOB, persists it, and returns a success response. The user sees a success notification and is redirected to login.

**Why this priority**: This is the core integration point. Without it, the DOB captured on the frontend is silently discarded and never reaches the backend. All other stories depend on the DOB being stored at registration time.

**Independent Test**: Can be fully tested by submitting the registration form with a valid DOB and verifying the backend returns HTTP 201 with the user record, then confirming the DOB is persisted. Separately, submitting without a DOB or with an invalid DOB should return a clear validation error.

**Acceptance Scenarios**:

1. **Given** a user fills in all registration fields including a valid DOB, **When** they submit the form, **Then** the request includes `dateOfBirth` in the payload and the backend returns HTTP 201
2. **Given** a user submits the registration form without a DOB, **When** the request reaches the backend, **Then** a validation error is returned indicating DOB is required
3. **Given** a user submits a future date as their DOB, **When** the request is processed, **Then** the backend returns a 400 error: "Date of birth cannot be in the future"
4. **Given** a user submits a DOB more than 200 years in the past, **When** the request is processed, **Then** the backend returns a 400 error indicating the date is out of range
5. **Given** a valid registration with DOB is submitted, **When** the backend responds with success, **Then** the user sees a success toast and is redirected to the login page

---

### User Story 2 - Frontend Payload Includes DOB (Priority: P1)

The frontend registration service maps the `dateOfBirth` field from the form into the API request payload. The field is formatted correctly before being sent to the backend.

**Why this priority**: Without this, the DOB field exists on the form but is never included in the API call — the integration is broken at the source.

**Independent Test**: Can be fully tested by inspecting the outgoing HTTP request payload when the registration form is submitted — `dateOfBirth` must be present and correctly formatted.

**Acceptance Scenarios**:

1. **Given** the user has entered a valid DOB in the form, **When** the registration service constructs the API request, **Then** the payload includes `dateOfBirth` in `YYYY-MM-DD` format
2. **Given** the registration service sends the payload, **When** the backend receives it, **Then** the `dateOfBirth` value matches what the user entered
3. **Given** the backend returns a DOB validation error, **When** the frontend receives it, **Then** a descriptive error toast is shown to the user

---

### User Story 3 - End-to-End Validation Consistency (Priority: P2)

Both the frontend (Zod schema) and the backend enforce the same DOB validation rules — required, no future dates, max 200 years. A user who bypasses frontend validation still receives a clear error from the backend.

**Why this priority**: Defence-in-depth. Frontend validation improves UX; backend validation ensures data integrity. Both must agree on the rules.

**Independent Test**: Can be tested by sending a raw API request with an invalid DOB directly to the backend (bypassing the form) and verifying the same validation rules are enforced.

**Acceptance Scenarios**:

1. **Given** a direct API call is made with a missing DOB, **When** the backend processes it, **Then** a 400 error is returned
2. **Given** a direct API call is made with a future DOB, **When** the backend processes it, **Then** a 400 error is returned with a clear message
3. **Given** a direct API call is made with a DOB over 200 years ago, **When** the backend processes it, **Then** a 400 error is returned
4. **Given** the frontend Zod schema and backend validation rules are compared, **When** evaluated, **Then** both enforce identical constraints (required, no future, max 200 years)

---

## Quality Acceptance Criteria *(aligned with constitution)*

### Code Quality (Principle I: Code Quality Excellence)

- **QA-001**: MUST achieve min 80% code coverage for all DOB-related business logic (payload mapping, validation, service layer)
- **QA-002**: MUST pass ESLint (frontend) with zero errors and ≤5 warnings on all modified files
- **QA-003**: MUST have ≤3% code duplication; DOB formatting logic must not be duplicated across service and form
- **QA-004**: MUST have cyclomatic complexity ≤5 per function for all DOB mapping and validation methods

### Test-Driven Development (Principle II: TDD)

- **QA-005**: MUST follow Red-Green-Refactor: tests written first, fail, then implement
- **QA-006**: MUST include unit tests for the registration service payload mapping (DOB field inclusion)
- **QA-007**: MUST include integration tests for the full registration flow with DOB (frontend → proxy → backend)
- **QA-008**: MUST include an E2E test covering the registration form submission with a valid DOB
- **QA-009**: All acceptance scenarios above MUST have corresponding automated tests

### User Experience Consistency (Principle III: UX Consistency)

- **QA-010**: DOB validation error messages from the backend MUST follow the existing error toast format used in the registration flow
- **QA-011**: No new loading states or UI patterns introduced — existing registration UX is preserved
- **QA-012**: WCAG 2.1 AA compliance maintained — no regressions on the DOB field accessibility attributes

### Performance Requirements (Principle IV: Performance)

- **QA-015**: Registration endpoint MUST maintain existing p95 ≤200ms, p99 ≤500ms SLA — adding DOB must not cause measurable regression
- **QA-016**: Frontend form submission response time ≤100ms for interactive feedback (existing standard)

**Edge Cases**:

- What happens when `dateOfBirth` is sent as an unparseable string (e.g., `"not-a-date"`)? Backend must return 400 with a clear parse error.
- What happens when `dateOfBirth` is exactly 200 years ago today? This is a valid boundary — must be accepted.
- What happens when `dateOfBirth` is today's date? Must be rejected (cannot be born today for a patient portal).
- What happens when a legacy user (no DOB) logs in after this change? Out of scope — handled by spec 045.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The frontend registration service MUST include `dateOfBirth` in the API request payload when submitting the registration form
- **FR-002**: The `dateOfBirth` field MUST be formatted as `YYYY-MM-DD` in the API request payload
- **FR-003**: The backend registration endpoint MUST accept and validate the `dateOfBirth` field
- **FR-004**: The `dateOfBirth` field MUST be required — registration MUST fail if it is absent from the request
- **FR-005**: The backend MUST reject a `dateOfBirth` that is today or any future date with a 400 validation error
- **FR-006**: The backend MUST reject a `dateOfBirth` that results in an age greater than 200 years with a 400 validation error
- **FR-007**: The backend MUST persist the validated `dateOfBirth` to the user record in the database
- **FR-008**: On a DOB validation error from the backend, the frontend MUST display a descriptive error toast to the user
- **FR-009**: The existing registration flow (fullName, email, password, confirmPassword) MUST continue to work without regression

### Key Entities

- **Registration Request**: The inbound payload for new account creation; now includes a required `dateOfBirth` field (`YYYY-MM-DD` format) subject to validation rules
- **User**: The patient account record; gains a `dateOfBirth` attribute persisted at registration time
- **Registration Service (Frontend)**: The client-side service responsible for constructing and sending the registration API payload; must be updated to include `dateOfBirth`

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of registration form submissions with a valid DOB result in the DOB being included in the API payload and persisted — zero silent data-loss failures
- **SC-002**: 100% of registration requests with an invalid DOB (missing, future, over 200 years) are rejected with a 400 error and a user-visible error toast
- **SC-003**: The existing registration flow passes all pre-existing tests with zero regressions after this change
- **SC-004**: The registration endpoint maintains its existing response-time SLA (p95 ≤200ms) after the DOB field is added
- **SC-005**: All DOB-related acceptance scenarios have corresponding automated tests passing in CI

---

## Assumptions

- The frontend DOB field (`dateOfBirth`) is already implemented and captured by the registration form (spec 047 — complete)
- The backend already supports DOB on the registration endpoint (spec 045 — complete); this spec covers the frontend-to-backend wiring
- The `dateOfBirth` value is sent as `YYYY-MM-DD` (ISO format) in the API payload; the backend handles formatting for storage and response
- The Next.js proxy route (`/api/auth/register`) already exists from spec 041 and does not need to be recreated — only the payload mapping in the service needs updating
- No changes to the backend API contract are required — the endpoint already accepts `dateOfBirth`
- No changes to the login or profile API responses are in scope for this spec (covered by spec 045)
- The existing Axios client and interceptors from spec 041 are in place and will be reused
