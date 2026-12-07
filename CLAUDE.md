# Multi-Tenant SaaS Management Platform

POC: organizations share one app; each tenant's data stays isolated.
Shared database, shared schema, `tenant_id` on tenant-owned records. Modular monolith.

## Stack
- Frontend: Angular 17+, Tailwind CSS
- Backend: Node.js, Express, TypeScript (strict)
- Language: TypeScript across the whole project, with ES modules (`import`/`export`), no CommonJS. Backend relative imports end in `.js`.
- Database: PostgreSQL with Prisma
- Auth: short-lived JWT access token + rotating refresh token in HTTP-only cookie
- Tests: Jest + Supertest
- Validation: Zod or express-validator (not decided yet)

## Layout (`frontend/` and `backend/prisma/` not created yet)
- `backend/src/{config,middleware,modules,utils}`, plus `app.ts` and `server.ts`
- `backend/src/modules/<feature>/`: routes, controller, service, validation
- `backend/prisma/`: `schema.prisma` and migrations
- `backend/tests/`: Jest + Supertest tests
- `frontend/`: Angular app
- API prefix: `/api/v1`

## Commands
Backend, run from `backend/` (Node 22+):
- Install: `npm install`
- Run: `npm run dev` (watch mode), or `npm run build` then `npm start`
- Test: `npm test` (type-checks first); type check only: `npm run typecheck`
- Config: copy `.env.example` to `.env` (optional; defaults work locally)
- Health check: `GET http://localhost:3000/api/v1/health`

Frontend and migrate commands: not set up yet.

## Rules
- Resolve the tenant from the authenticated user and verified membership. Never trust a tenant ID from the client as proof of access.
- Scope every tenant-owned read, update and delete by that tenant ID.
- Check that related records (project, task, member) belong to the same tenant.
- Enforce permissions on the backend; hiding UI is not enough.
- Keep controllers thin; business rules go in services.
- Validate all request input.
- Use transactions for multi-step writes and plan-limit checks.
- Never log or commit secrets, passwords or raw tokens. Keep `.env.example` with placeholders only.
- Every tenant-owned resource needs tests for allowed and denied cross-tenant access.

## Working method
- Roadmap: `docs/plan.md`. Read only the section needed for the current task, not the whole file.
- One module at a time: schema, API contract, backend, tests, then UI.
- Don't add Redis, BullMQ or other later-phase items unless asked.
- Development machine is Windows.
