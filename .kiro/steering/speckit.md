# SpecKit Integration

This project uses **SpecKit** — a structured AI-assisted SDLC workflow for feature development.

## Available Commands

Use these skills by invoking them in chat:

| Command | Skill | Purpose |
|---------|-------|---------|
| `speckit-specify` | speckit-specify | Create a new feature spec from a natural language description |
| `speckit-clarify` | speckit-clarify | Clarify ambiguities in the current feature spec (run before plan) |
| `speckit-plan` | speckit-plan | Generate implementation plan, data model, and contracts |
| `speckit-tasks` | speckit-tasks | Generate dependency-ordered tasks.md from the plan |
| `speckit-analyze` | speckit-analyze | Cross-artifact consistency analysis (run after tasks) |
| `speckit-implement` | speckit-implement | Execute all tasks in tasks.md |
| `speckit-checklist` | speckit-checklist | Generate requirements quality checklists |
| `speckit-constitution` | speckit-constitution | Create or amend project governance constitution |
| `speckit-taskstoissues` | speckit-taskstoissues | Convert tasks.md into GitHub issues |

## Recommended Workflow

```
speckit-specify → speckit-clarify → speckit-plan → speckit-tasks → speckit-analyze → speckit-implement
```

## Project Structure

- `.specify/` — SpecKit configuration, templates, scripts, and memory
- `.specify/memory/constitution.md` — Project governance principles
- `.specify/templates/` — Spec, plan, tasks, and checklist templates
- `specs/` — All feature specs (one folder per feature)

## Active Feature

Current branch: `047-dob-field-registration`
Feature spec: `specs/047-dob-field-registration/` (if it exists)

## Context Update

After running `speckit-plan`, the agent context (AGENTS.md) is updated automatically via:
`.specify/integrations/kiro/scripts/update-context.sh`
