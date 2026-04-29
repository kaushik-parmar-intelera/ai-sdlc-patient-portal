---
name: "speckit-analyze"
description: "Perform a non-destructive cross-artifact consistency and quality analysis across spec.md, plan.md, and tasks.md after task generation."
compatibility: "Requires spec-kit project structure with .specify/ directory"
metadata:
  author: "github-spec-kit"
  source: "templates/commands/analyze.md"
---

## User Input

```text
$ARGUMENTS
```

You **MUST** consider the user input before proceeding (if not empty).

## Goal

Identify inconsistencies, duplications, ambiguities, and underspecified items across the three core artifacts (`spec.md`, `plan.md`, `tasks.md`) before implementation. This command MUST run only after `/speckit.tasks` has successfully produced a complete `tasks.md`.

## Operating Constraints

**STRICTLY READ-ONLY**: Do **not** modify any files. Output a structured analysis report only.

**Constitution Authority**: The project constitution (`.specify/memory/constitution.md`) is **non-negotiable**. Constitution conflicts are automatically CRITICAL.

## Execution Steps

1. Run `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` from repo root and parse JSON for FEATURE_DIR and AVAILABLE_DOCS. Abort with an error message if any required file is missing.

2. **Load Artifacts**: Load spec.md, plan.md, tasks.md, and constitution.md.

3. **Build Semantic Models**: Create internal representations of requirements, user stories, task coverage mapping, and constitution rule set.

4. **Detection Passes**:
   - A. Duplication Detection
   - B. Ambiguity Detection (vague adjectives, unresolved placeholders)
   - C. Underspecification (requirements missing measurable outcomes)
   - D. Constitution Alignment
   - E. Coverage Gaps (requirements with zero tasks, tasks with no requirement)
   - F. Inconsistency (terminology drift, conflicting requirements)

5. **Severity Assignment**: CRITICAL / HIGH / MEDIUM / LOW

6. **Produce Compact Analysis Report** (Markdown, no file writes):
   - Findings table with ID, Category, Severity, Location, Summary, Recommendation
   - Coverage Summary Table
   - Constitution Alignment Issues
   - Unmapped Tasks
   - Metrics (total requirements, tasks, coverage %, issue counts)

7. **Provide Next Actions**: Recommend resolving CRITICAL issues before `/speckit.implement`.

8. **Offer Remediation**: Ask if user wants concrete remediation suggestions (do NOT apply automatically).

## Operating Principles

- **NEVER modify files** (read-only analysis)
- **Prioritize constitution violations** (always CRITICAL)
- **Report zero issues gracefully** (emit success report with coverage statistics)

## Context

$ARGUMENTS
