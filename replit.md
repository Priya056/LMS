# Fraylon Academy LMS

A Learning Management System delivering CS50 Python and CS50 AI problem sets to students — with code submission, automated check50 testing, progress tracking, and user accounts.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/fraylon-lms run dev` — run the frontend (port 18311)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `SESSION_SECRET` — Session signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: express-session + bcryptjs (email/password)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle ORM table definitions (users, problems, submissions)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/routes/runner.ts` — check50 subprocess integration
- `artifacts/fraylon-lms/src/` — React frontend (pages: home, problem, login, register, dashboard)

## Architecture decisions

- Contract-first: OpenAPI spec drives both server-side Zod validation and client-side React Query hooks via Orval codegen
- Sessions stored in PostgreSQL via connect-pg-simple (no JWT)
- check50 runs as a subprocess with a 20s timeout; gracefully degrades if check50 is not installed
- Submissions are saved even when check50 is unavailable so students' code is always recorded
- Anonymous users can submit code (user_id = 0); full history requires login

## Product

- **Homepage** — CS50P and CS50AI problems in a grid, grouped by course
- **Problem page** — problem description + VS Code-style code editor + "Run Tests" button
- **Result display** — inline pass/fail badge + terminal-style output after submission
- **Register / Login** — email + password auth with session cookies
- **Dashboard** — submission history with pass/fail badges and per-course stats

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- check50 must be installed on the server for real test execution (`pip install check50`)
- After adding new schema files to `lib/db/src/schema/`, run `pnpm run typecheck:libs` to rebuild the DB lib before typechecking dependent packages
- Always re-run codegen after changing `lib/api-spec/openapi.yaml`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
