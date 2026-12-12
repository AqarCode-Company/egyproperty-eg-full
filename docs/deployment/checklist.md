# Deployment & Integration Checklist

## 1. Prerequisites
- Node 22 + pnpm 9.15, .NET 8 SDK, PostgreSQL 16, Docker (optional).

## 2. Secrets (set in your host / .env)
- `Jwt__SigningKey` — 32+ random chars (`openssl rand -base64 48`).
- `ConnectionStrings__DefaultConnection` — Postgres DSN.
- `Cors__AllowedOrigins` — exact frontend origins (no wildcard in prod).
- `NEXT_PUBLIC_API_BASE_URL` — public API base, e.g. `https://api.egyproperty.eg/v1`.
- `Media__PublicBaseUrl` — public CDN/base for uploaded media.

## 3. Database
1. Apply `001_initial_schema.sql`, `002_seed_egypt_portfolio.sql`, `003_users_and_media.sql` in order.
2. Change the seeded `admin@egyproperty.eg` password immediately.

## 4. Build
- Frontends: `pnpm run build` (turbo builds web + admin; verified locally).
- API: `dotnet publish apps/api/EgyProperty.Api.csproj -c Release` (verified: 0 warnings, 0 errors).
- Images: `infrastructure/docker/Dockerfile.{web,admin,api}`.

## 5. Backend routes to finish before `mode: 'remote'`
The api-client calls these paths; add the controllers before switching the
client from `hybrid` to `remote`:
- `/v1/projects` (list, by-slug, create)
- `/v1/developers` (list, by-slug, create/update/delete)
- `/v1/analytics/summary`
- `/v1/users` (list, toggle-active)

## 6. Post-deploy verification
- `GET /health` → `{ status: "ok" }`.
- Public site: `/` redirects to `/en`, `/ar` renders RTL.
- Admin: login at `/` → dashboard loads KPIs.
- Media upload returns a reachable `publicUrl`.
