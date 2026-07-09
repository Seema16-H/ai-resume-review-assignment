# AI Resume Review Microservice & Admin Console

Backend-heavy service that reviews a candidate's resume against a job
description using an AI provider, plus a small React admin console for
recruitment operations. Built for the Yesreal Technologies take-home
assignment.

## 1. Architecture Overview

```
┌─────────────────┐        ┌──────────────────────┐        ┌────────────────┐
│  React Admin     │  HTTP  │  Express API         │  SQL   │  PostgreSQL    │
│  Console (Vite)  │ ─────▶ │  (controllers →      │ ─────▶ │  (normalized   │
│                  │        │   services → db)     │        │   schema)      │
└─────────────────┘        │                       │        └────────────────┘
                            │  ┌─────────────────┐  │
                            │  │  AIProvider      │  │
                            │  │  interface       │──┼──▶  OpenAI API
                            │  │  (Mock / OpenAI) │  │      (or Mock, deterministic)
                            │  └─────────────────┘  │
                            └──────────────────────┘
```

**Layering (backend):** `routes → controller → service → db`. Controllers
are intentionally thin — all business logic and every AI/OpenAI call is
isolated inside `src/ai/` and the `*.service.ts` files, never touched
directly by a controller. This was a specific requirement in the
assignment ("OpenAI calls must be isolated from controllers").

**Why Node.js + Express, not Spring Boot:** the assignment mandates this
stack specifically to validate skills beyond the candidate's primary Java
background. See `docs/MIGRATION_RUNBOOK.md` for how an existing Spring
Boot API would be modernized into this shape.

## 2. Entity-Relationship Diagram

```
job_descriptions            candidates
┌───────────────┐           ┌───────────────┐
│ id (PK)       │           │ id (PK)       │
│ title         │           │ full_name     │
│ description   │           │ email         │
│ mandatory_    │           │ resume_text   │
│  skills[]     │           │ created_at    │
│ nice_to_have_ │           └───────┬───────┘
│  skills[]     │                   │
└───────┬───────┘                   │
        │                           │
        │      review_requests      │
        │     ┌───────────────┐     │
        └────▶│ id (PK)       │◀────┘
              │ candidate_id  │
              │ job_desc_id   │
              │ prompt_id ────┼──────▶ prompts (versioned templates)
              │ status        │
              └───────┬───────┘
                      │ 1:1 (latest)
                      ▼
              ai_reviews
              ┌───────────────────────────┐
              │ id (PK)                   │
              │ review_request_id (FK)    │
              │ role_fit_score            │
              │ missing_mandatory_skills[]│
              │ recommended_complexity    │
              │ interviewer_notes         │
              │ raw_ai_response (JSONB)   │
              └───────────────────────────┘

audit_logs (independent table, references any entity_type/entity_id)
```

## 3. API List

| Method | Path                     | Description                                  |
|--------|--------------------------|-----------------------------------------------|
| GET    | `/health`                | Liveness check                                |
| POST   | `/api/jobs`              | Create a job description                      |
| GET    | `/api/jobs`              | List job descriptions                          |
| GET    | `/api/jobs/:id`          | Get one job description                       |
| POST   | `/api/candidates`        | Submit a candidate + resume text               |
| GET    | `/api/candidates`        | List candidates                                |
| GET    | `/api/candidates/:id`    | Get one candidate                              |
| POST   | `/api/reviews`           | Trigger an AI review for a candidate + job     |
| GET    | `/api/reviews/history`   | List all review requests with results          |
| GET    | `/api/reviews/:id`       | Get a specific review request + result         |

Full request/response examples: `postman/AI-Resume-Review.postman_collection.json`.

## 4. Running Locally

### Option A — Docker Compose (fastest)

```bash
docker compose up --build
```

- Backend: http://localhost:4000
- Frontend: http://localhost:5173
- Postgres: localhost:5432 (migrations auto-run on first boot via `docker-entrypoint-initdb.d`)

### Option B — Manual

```bash
# 1. Start Postgres yourself, then create the DB
createdb resume_review

# 2. Backend
cd backend
cp .env.example .env      # edit DATABASE_URL if needed
npm install
psql "$DATABASE_URL" -f src/db/migrations/001_init.sql
psql "$DATABASE_URL" -f src/db/migrations/002_seed_prompt.sql
npm run dev                # runs on :4000

# 3. Frontend (separate terminal)
cd frontend
npm install
npm run dev                # runs on :5173, proxies /api to :4000
```

### Running tests

```bash
cd backend
npm test
```

Tests use the deterministic `MockAIProvider` — no OpenAI key required.

### Using the real OpenAI provider

Set in `backend/.env`:

```
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

If no key is set, the service automatically falls back to the mock
provider so the app is always demoable.

## 5. Assumptions

- Resume input is plain text (no PDF/DOCX parsing) — out of scope for the
  8-hour timebox; a real implementation would add a parsing step upstream.
- No authentication/authorization layer — this is an internal admin tool
  in the assignment's scope; flagged as a production risk below.
- Single active prompt version is used per review (`is_active = true`,
  highest version). Multiple concurrent prompt experiments (A/B testing)
  are not implemented.
- "Role fit score" and "recommended complexity" are simple derived values;
  the mock provider uses keyword matching, the real OpenAI provider trusts
  the model's own JSON output.

## 6. Production Risks / Known Gaps

- **No auth**: admin console and API are open. Needs JWT/session auth and
  role-based access before any real deployment.
- **No rate limiting** on `/api/reviews` — a malicious or buggy client
  could trigger excessive OpenAI spend.
- **Synchronous AI calls**: review requests block on the OpenAI round-trip.
  At scale this should move to a queue (e.g. BullMQ) with async status
  polling instead of a blocking HTTP call.
- **No retry/backoff** around the OpenAI HTTP call — a transient network
  blip currently marks the whole review as `failed`.
- **Resume text stored in plaintext** — depending on data sensitivity,
  consider encryption at rest.

## 7. Repository Structure

```
/backend        Express + TypeScript API, PostgreSQL migrations, tests
/frontend       React + Vite admin console
/docs           Migration runbook, code review checklist
/postman        API collection for manual testing
/.github        CI pipeline (GitHub Actions)
docker-compose.yml
```

## 8. Disclosure

Boilerplate scaffolding (project structure, repetitive CRUD patterns) was
accelerated with AI-assisted tooling; all business logic, schema design,
and architectural decisions were reviewed and can be explained line by
line during the technical review.
