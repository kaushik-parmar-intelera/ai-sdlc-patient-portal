---
name: "speckit-checklist"
description: "Generate a custom checklist for the current feature based on user requirements."
compatibility: "Requires spec-kit project structure with .specify/ directory"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/checklist.md"
---

## Checklist Purpose: "Unit Tests for English"

**CRITICAL CONCEPT**: Checklists are **UNIT TESTS FOR REQUIREMENTS WRITING** — they validate the quality, clarity, and completeness of requirements in a given domain.

**NOT for verification/testing**:
- ❌ NOT "Verify the button clicks correctly"
- ❌ NOT "Test error handling works"

**FOR requirements quality validation**:
- ✅ "Are visual hierarchy requirements defined for all card types?" (completeness)
- ✅ "Is 'prominent display' quantified with specific sizing/positioning?" (clarity)

## User Input

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

## Execution Steps

1. **Setup**: Run `.specify/scripts/bash/check-prerequisites.sh --json` from repo root and parse JSON for FEATURE_DIR and AVAILABLE_DOCS list.

2. **Clarify intent**: Derive up to THREE initial contextual clarifying questions generated from the user's phrasing + extracted signals from spec/plan/tasks. Only ask about information that materially changes checklist content.

3. **Understand user request**: Combine `$ARGUMENTS` + clarifying answers to derive checklist theme, must-have items, and focus areas.

4. **Load feature context**: Read spec.md, plan.md (if exists), tasks.md (if exists) from FEATURE_DIR.

5. **Generate checklist** - Create "Unit Tests for Requirements":
   - Create `FEATURE_DIR/checklists/` directory if it doesn't exist
   - Generate unique checklist filename based on domain (e.g., `ux.md`, `api.md`, `security.md`)
   - If file does NOT exist: Create new file, number items starting from CHK001
   - If file exists: Append new items continuing from the last CHK ID
   - Never delete or replace existing checklist content

   **Every checklist item MUST evaluate REQUIREMENTS THEMSELVES for**:
   - **Completeness**: Are all necessary requirements present?
   - **Clarity**: Are requirements unambiguous and specific?
   - **Consistency**: Do requirements align with each other?
   - **Measurability**: Can requirements be objectively verified?
   - **Coverage**: Are all scenarios/edge cases addressed?

   **Item format**: `- [ ] CHK### Question about requirement quality [Dimension, Spec §X.Y]`

   **🚫 ABSOLUTELY PROHIBITED**:
   - ❌ Any item starting with "Verify", "Test", "Confirm" + implementation behavior
   - ❌ References to code execution, user actions, system behavior

   **✅ REQUIRED PATTERNS**:
   - ✅ "Are [requirement type] defined/specified/documented for [scenario]?"
   - ✅ "Is [vague term] quantified/clarified with specific criteria?"
   - ✅ "Can [requirement] be objectively measured/verified?"

6. **Structure Reference**: Generate the checklist following the canonical template in `.specify/templates/checklist-template.md`.

7. **Report**: Output full path to checklist file, item count, and summarize whether the run created a new file or appended to an existing one.
