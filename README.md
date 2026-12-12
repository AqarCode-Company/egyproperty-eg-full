# Egy Property Monorepo

Production-oriented real estate platform built with Next.js App Router, TypeScript, Tailwind CSS, ASP.NET Core Web API, and PostgreSQL.

## Workspace Layout

- `apps/web` — Public Next.js App Router website (SSR, SEO, bilingual EN/AR RTL/LTR, property discovery, lead capture)
- `apps/admin` — Independent Next.js App Router Admin Dashboard (inventory, projects, CRM, analytics, RBAC)
- `apps/api` — ASP.NET Core 8 Web API + Entity Framework Core + PostgreSQL
- `packages/` — Shared `ui`, `types`, `schemas`, `api-client`, `config`, `eslint-config`, `tsconfig`
- `infrastructure/` — PostgreSQL DDL/seeds, Docker Compose, GitHub Actions CI
- `docs/` — Architecture, OpenAPI 3.1, and database documentation
