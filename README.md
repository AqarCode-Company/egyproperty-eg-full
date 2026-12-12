# Egy Property — Monorepo

Production-ready luxury real estate platform for Egypt: a public bilingual (EN/AR, LTR/RTL) storefront, an independent operations admin console, and an ASP.NET Core API backed by PostgreSQL.

## Workspace layout

```
apps/
  web/     Public Next.js 15 App Router storefront (SSR, SEO, i18n /en + /ar)
  admin/   Next.js 15 operations console (inventory, CRM, RBAC, analytics)
  api/     ASP.NET Core 8 Web API + EF Core + PostgreSQL
packages/
  types/        Shared TypeScript contracts
  schemas/      Shared Zod validation schemas
  config/       Design tokens, currency formatting, district taxonomy
  api-client/   Typed HTTP client + preview seed data
  ui/           Shared React + Tailwind v4 primitives
  eslint-config/ Shared ESLint rules
infrastructure/
  database/     PostgreSQL DDL + seed scripts (001 → 003)
  docker/       Dockerfiles + docker-compose for the full stack
.github/
  workflows/    CI (pnpm + turbo + dotnet build)
```

## Requirements

- Node.js ≥ 22 and `pnpm` 9.15 (enabled automatically via `corepack enable`)
- .NET SDK 8.0 (API)
- Docker + Docker Compose (optional, for the full stack)

## Local development

```bash
corepack enable
pnpm install

pnpm dev             # runs web (3001) + admin (3002) via turbo
pnpm run typecheck   # tsc across all workspaces
pnpm run lint        # eslint across all workspaces
pnpm run build       # production build of both Next.js apps
```

The frontends read the API base URL from `NEXT_PUBLIC_API_BASE_URL`
(default `http://localhost:5000/v1`).

## Full stack via Docker

```bash
cp .env.example .env      # then edit secrets
pnpm docker:up            # postgres + api (5000) + web (3001) + admin (3002)
pnpm docker:down
```

The API exposes Swagger UI at `/swagger` in Development.

## Integration checklist (before you build/deploy as owner)

Frontend → API wiring is centralized in `packages/api-client/src/client.ts`.
Each call maps to a backend route:

| Frontend call | API route | Auth |
|---|---|---|
| `properties.list/getBySlug/create/update/remove` | `/v1/properties` | public read, `[Authorize]` write |
| `projects.*` | `/v1/projects` | public read |
| `developers.*` | `/v1/developers` | public read |
| `leads.submit` | `POST /v1/leads` | public |
| `leads.list/update` | `/v1/leads` | `[Authorize]` |
| `analytics.summary` | `/v1/analytics/summary` | `[Authorize]` |
| `users.*` | `/v1/users` | `[Authorize]` |
| `auth.login/me` | `/v1/auth` | public login, `[Authorize]` me |
| `POST /v1/media/upload` | `/v1/media/upload` | `[Authorize(Roles=admin,advisor,editor)]` |
| `GET /health` | health probe | public |

> **Note:** the API currently ships `Auth`, `Health`, `Leads`, `Media`, and
> `Properties` controllers. `projects`, `developers`, `analytics`, `users`
> routes are consumed by the admin/frontend client and must be added before
> those screens run in `mode: 'remote'`. Until then the client runs in
> `hybrid` mode with in-memory seed data so UI screens stay functional.

## Environment variables

See `.env.example`. Critical production values:

- `Jwt__SigningKey` — ≥32 random chars (never ship the default)
- `ConnectionStrings__DefaultConnection` — Postgres connection string
- `Cors__AllowedOrigins` — comma-separated frontend origins
- `NEXT_PUBLIC_API_BASE_URL` — public API URL used by the browsers

## Default admin credentials

Seeded by `infrastructure/database/003_users_and_media.sql`:

- email: `admin@egyproperty.eg`
- password: `ChangeMe123!` — **change immediately after first login**

## Database

Run on first Postgres boot (mounted into `docker-entrypoint-initdb.d`):
`001_initial_schema.sql` → `002_seed_egypt_portfolio.sql` → `003_users_and_media.sql`.

## Docs

- `docs/architecture/overview.md`
- `docs/api/openapi.yaml`
- `docs/database/schema.md`
- `docs/deployment/checklist.md`
