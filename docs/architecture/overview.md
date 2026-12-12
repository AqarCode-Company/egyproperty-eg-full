# Egy Property — Monorepo Architecture Overview

## Applications (`apps/`)
- **`apps/web`**: Public Next.js App Router storefront focused on SEO (`generateMetadata`, JSON-LD `RealEstateListing`), bilingual LTR/RTL rendering (`/en`, `/ar`), property discovery, project/developer directories, and lead capture.
- **`apps/admin`**: Independent Next.js App Router internal operations console for inventory CRUD, CRM lead pipeline management, team RBAC, and district pricing analytics.
- **`apps/api`**: ASP.NET Core 8 Web API backed by PostgreSQL (`Npgsql.EntityFrameworkCore.PostgreSQL`), JWT Bearer authentication, and OpenAPI/Swagger documentation.

## Shared Workspace Packages (`packages/`)
- **`@egy-property/types`**: Canonical TypeScript entities and API pagination/problem contracts.
- **`@egy-property/schemas`**: Shared Zod validation schemas for client forms and API payloads.
- **`@egy-property/api-client`**: Centralized typed HTTP client with token injection and normalized `ApiClientError` handling.
- **`@egy-property/config`**: Centralized design tokens, currency formatting (`EGP`/`USD`), and district taxonomy.
- **`@egy-property/ui`**: Reusable accessible React + Tailwind v4 UI primitives.
