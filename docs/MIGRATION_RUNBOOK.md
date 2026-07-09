# Migration Runbook: Java/Spring Boot API → Node.js/Express AI Resume Review Service

## Context

This document assumes an existing Java/Spring Boot monolith that exposes a
candidate/job management API and needs to be modernized into (or integrated
with) this Node.js-based AI resume review microservice.

## 1. Strangler-Fig Approach (recommended)

Rather than a big-bang rewrite, run both services side by side and migrate
traffic incrementally:

1. Deploy this Node.js service alongside the existing Spring Boot app.
2. Put an API gateway / reverse proxy (nginx, or Spring Cloud Gateway if it
   already exists) in front of both.
3. Route only the **new** AI-review endpoints (`/api/reviews/*`) to the
   Node.js service. Everything else keeps going to Spring Boot.
4. Once resume/candidate data ownership moves to Postgres tables in this
   service, migrate `jobs` and `candidates` endpoints one at a time.
5. Retire the corresponding Spring Boot controllers only after the new
   endpoints have run in production with matching output for a full
   release cycle.

## 2. Data Migration

- Export existing `candidates` and `job_descriptions` tables (or JPA
  entities) from the Spring Boot database.
- Write a one-time ETL script (Node.js script using the `pg` client, or a
  Flyway/Liquibase-style migration) to backfill the new normalized schema
  (see `backend/src/db/migrations/001_init.sql`).
- Keep `audit_logs` starting fresh in the new service — don't try to
  backfill historical audit trails, just start logging from cut-over.

## 3. Contract Compatibility

- If existing Java clients call the old REST endpoints directly, introduce
  a thin adapter layer in the gateway that maps old request/response shapes
  to the new service's JSON contract, so client apps don't need to change
  on day one.
- Document any field-name or type differences (e.g. Spring Boot's
  camelCase DTOs vs. this service's DB column naming) in an OpenAPI diff.

## 4. AI/OpenAI Integration

- If the Spring Boot app previously called OpenAI (or another LLM) directly
  from a service class, that logic maps directly onto this repo's
  `AIProvider` interface (`backend/src/ai/AIProvider.ts`). Port the prompt
  templates into the `prompts` table so they're versioned, instead of
  hard-coded Java strings.

## 5. Operational Risks to Flag Before Go-Live

- **Connection pool sizing**: Node's `pg.Pool` and Spring's HikariCP both
  need tuning against the same Postgres instance if running side by side —
  watch for connection exhaustion during the transition window.
- **Timezone/serialization differences**: Java's `Instant`/`LocalDateTime`
  serialization can differ subtly from Node's `TIMESTAMPTZ` handling —
  verify with a shared contract test.
- **Auth**: if Spring Security handled auth via sessions/JWT, this service
  needs an equivalent middleware before it can safely go public (not
  implemented in this assignment scope — flagged as a production risk).
- **Rollback plan**: keep the gateway able to flip traffic back to Spring
  Boot instantly if the new service misbehaves in production.

## 6. Suggested Cut-over Order

1. `/api/jobs` (low risk, simple CRUD)
2. `/api/candidates` (low risk, simple CRUD)
3. `/api/reviews` (higher risk — new AI-dependent logic, monitor closely)
