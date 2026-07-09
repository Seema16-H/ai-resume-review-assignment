# Code Review Checklist — AI Resume Review Module

Use this checklist when reviewing a junior developer's PR against this
module (or when reviewing your own work before requesting review).

## Architecture & Layering

- [ ] Controllers stay thin — no direct DB queries or AI provider calls inside a controller.
- [ ] All business logic lives in a `*.service.ts` file, not in the route file.
- [ ] Any new AI provider still implements the `AIProvider` interface — never import the OpenAI SDK directly outside `src/ai/`.
- [ ] New DB queries use parameterized queries (`$1, $2...`) — never string-concatenated SQL.

## Validation & Error Handling

- [ ] Every new POST/PUT route has a Zod schema and uses `validateBody`.
- [ ] Errors thrown are one of the `AppError` subclasses (`NotFoundError`, `ValidationError`, `ExternalServiceError`), not raw `Error` or `throw "string"`.
- [ ] No route handler has a bare `try/catch` that swallows errors silently — let them bubble to `errorHandler`.
- [ ] Async route handlers are wrapped in `asyncHandler` (or use `express-async-errors` consistently).

## Data & Migrations

- [ ] Any schema change comes with a new numbered migration file, never edits an old one.
- [ ] Foreign keys and indexes are added for any new relationship.
- [ ] Sensitive data (API keys, PII beyond what's needed) is never logged in `audit_logs` metadata.

## AI/Prompt Changes

- [ ] Any prompt template change is added as a **new version row** in `prompts`, not an in-place edit of an existing version (keeps history auditable).
- [ ] The `MockAIProvider` is updated/extended if the expected AI response shape changes, so tests don't silently start failing against a stale mock.

## Testing

- [ ] New service logic has at least one unit test (happy path + one edge case).
- [ ] Tests don't depend on a live OpenAI key — use the mock provider.
- [ ] Existing tests still pass locally (`npm test`) before requesting review.

## Frontend

- [ ] New API calls go through `api/client.ts`, not raw `fetch()` scattered in components.
- [ ] Loading and error states are handled in the UI (no silent failures).
- [ ] No secrets or backend URLs hard-coded in components — use the existing client + Vite proxy config.

## General Hygiene

- [ ] No `console.log` left in for debugging (use it intentionally for server logs only).
- [ ] `.env`, `node_modules`, and build output are not committed.
- [ ] Commit messages / PR description explain **why**, not just what changed.
