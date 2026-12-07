# Multi-Tenant SaaS Management Platform

A production-oriented Proof of Concept (POC) for a multi-tenant SaaS
application built with **Angular, Node.js, Express, PostgreSQL, and
Prisma**.

The platform allows multiple organizations to use one application while
keeping their users, projects, tasks, settings, and activity data
securely separated.

## 1. Project Overview

In a traditional single-tenant application, the application is generally
designed for one organization. In a multi-tenant application, multiple
organizations (tenants) share the same application and infrastructure.

For this POC, we will use a **shared database and shared schema**
approach. Tenant-owned records will contain a `tenant_id`, and backend
authorization and data-access rules will ensure that a tenant can access
only its own records.

### Example

-   ABC Technologies and XYZ Solutions both use the same application.
-   ABC users can access ABC's projects and employees.
-   XYZ users can access XYZ's projects and employees.
-   A platform Super Admin can manage organizations across the platform.
-   A user may belong to more than one organization and switch between
    their workspaces.

## 2. Goals

-   Build a multi-tenant application with secure tenant data isolation.
-   Implement authentication using access and refresh tokens.
-   Implement role-based and permission-based access control.
-   Support users who belong to multiple organizations.
-   Provide organization, user, role, project, and task management.
-   Record important actions using audit logs.
-   Add subscription plans and usage limits.
-   Demonstrate database design, indexing, transactions, testing, and
    deployment practices.

## 3. Technology Stack

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                Angular 17+             Single-page application

  UI styling              Tailwind CSS            Responsive UI

  Backend                 Node.js + Express.js    REST API

  Language                JavaScript initially    Backend implementation

  ORM                     Prisma                  Schema, migrations, and
                                                  database access

  Database                PostgreSQL              Relational data storage

  Authentication          JWT + refresh tokens    Authentication and
                                                  session renewal

  Password hashing        Argon2id or bcrypt      Secure password storage

  Validation              Zod or                  Validate API input
                          express-validator       

  API documentation       Swagger / OpenAPI       API documentation

  Testing                 Jest + Supertest        Unit and API
                                                  integration tests

  Cache / jobs (later     Redis + BullMQ          Caching and background
  phase)                                          jobs

  Containers              Docker + Docker Compose Local environment and
                                                  deployment

  Reverse proxy (later    Nginx                   Routing and TLS
  phase)                                          termination
  -----------------------------------------------------------------------

Use supported, mutually compatible package versions when setting up the
project. Do not assume every optional technology must be introduced in
the first phase.

## 4. Main User Types

  -----------------------------------------------------------------------
  User type                           Scope
  ----------------------------------- -----------------------------------
  `SUPER_ADMIN`                       Platform-wide organization and
                                      subscription management

  `TENANT_ADMIN`                      Manage users and settings inside
                                      their organization

  `MANAGER`                           Manage permitted projects and
                                      assigned teams

  `EMPLOYEE`                          Access resources allowed by
                                      assigned permissions
  -----------------------------------------------------------------------

Roles should map to permissions rather than having authorization logic
hard-coded throughout the application.

Example permissions:

-   `tenant.view`
-   `tenant.update`
-   `user.create`
-   `user.view`
-   `user.update`
-   `user.deactivate`
-   `role.manage`
-   `project.create`
-   `project.view`
-   `project.update`
-   `task.assign`
-   `billing.manage`
-   `audit_log.view`

## 5. Core Modules

### Platform administration

-   List, create, update, activate, and suspend organizations.
-   View platform-level user and tenant statistics.
-   Manage subscription plans and tenant subscriptions.

### Organization management

-   Organization registration and profile management.
-   Organization settings and workspace selection.
-   Invite and manage organization members.
-   Support users who belong to multiple organizations.

### Authentication and authorization

-   Registration and login.
-   Access-token and refresh-token lifecycle.
-   Logout and refresh-token revocation.
-   Password reset and account status checks.
-   Role-based and permission-based authorization.

### Project and task management

-   Create and manage projects within an organization.
-   Assign members to projects and tasks.
-   Track task status, priority, and due dates.
-   Enforce tenant ownership on every operation.

### Subscription management

-   Define Free, Pro, and Enterprise plans.
-   Assign plans to organizations.
-   Track subscription status and renewal dates.
-   Enforce plan limits, such as maximum users or projects.
-   Simulate billing initially; payment gateway integration is outside
    the MVP.

### Audit logs

-   Record important security and business actions.
-   Capture actor, tenant, action, resource, timestamp, and relevant
    metadata.
-   Restrict audit-log access to authorized users.

### Analytics

-   Platform-level tenant and user summaries.
-   Tenant-level project, task, and membership summaries.
-   Usage against subscription limits.

## 6. Multi-Tenant Database Strategy

**Selected approach: one PostgreSQL database with shared tables and a
`tenant_id` column on tenant-owned records.**

Benefits: - Straightforward migrations and operations. - Lower
infrastructure cost for a POC. - Simple reporting across tenants for
authorized platform operations. - A practical way to learn tenant
isolation and indexing.

Important rules: 1. Resolve the active tenant from authenticated
identity and verified membership. Never trust a tenant ID sent by the
browser as proof of access. 2. Scope every tenant-owned read, update,
and delete query by the active tenant. 3. Use database constraints and
composite unique indexes where appropriate. 4. Validate relationships
across tenant boundaries. 5. Use transactions for multi-step operations.
6. Add automated tests that attempt cross-tenant access. 7. Evaluate
PostgreSQL Row-Level Security (RLS) as an additional defense after the
application-level tenant context is working.

### Initial database entities

-   `tenants`
-   `users`
-   `tenant_users`
-   `roles`
-   `permissions`
-   `role_permissions`
-   `projects`
-   `project_members`
-   `tasks`
-   `plans`
-   `subscriptions`
-   `invitations`
-   `refresh_tokens`
-   `audit_logs`

The detailed columns, constraints, indexes, and relationships will be
documented in the database design phase and implemented in
`prisma/schema.prisma`.

## 7. High-Level Architecture

``` text
Angular application
       |
       | HTTPS / REST API
       v
Node.js + Express
       |
       +--> Authentication middleware
       |
       +--> Active tenant and membership resolution
       |
       +--> Permission authorization
       |
       +--> Feature modules
       |      +--> Tenants
       |      +--> Users and roles
       |      +--> Projects and tasks
       |      +--> Subscriptions
       |      +--> Audit logs
       |
       v
Prisma ORM
       |
       v
PostgreSQL
```

Later additions: - Redis for caching and rate limiting. - BullMQ for
asynchronous email and scheduled jobs. - Nginx for reverse proxy and TLS
termination. - Docker Compose for local multi-service development.

## 8. Repository Structure

A single repository can contain both frontend and backend:

``` text
multi-tenant-saas/
├── frontend/
│   └── Angular application
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── tenants/
│   │   │   ├── users/
│   │   │   ├── roles/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   ├── subscriptions/
│   │   │   ├── audit-logs/
│   │   │   └── analytics/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── prisma/
│       ├── schema.prisma
│       └── migrations/
├── docs/
├── docker-compose.yml
├── .gitignore
└── README.md
```

Each backend feature module should generally separate routes,
controller, service, and validation. Add a repository layer only where
it provides a clear benefit; avoid unnecessary abstraction.

## 9. Local Development Prerequisites

Install: - Node.js LTS and npm. - Angular CLI compatible with the
selected Angular version. - PostgreSQL, or Docker Desktop to run
PostgreSQL in a container. - Git. - A code editor such as Visual Studio
Code.

Optional later: - Docker Compose for the full local stack. - Redis when
background jobs or caching are introduced.

## 10. Getting Started

The exact commands and environment variables will be finalized during
Phase 1. The intended setup flow is:

1.  Clone the repository.
2.  Install frontend dependencies inside `frontend/`.
3.  Install backend dependencies inside `backend/`.
4.  Configure the PostgreSQL connection in the backend environment file.
5.  Define the Prisma schema.
6.  Run Prisma migrations.
7.  Start the Express API.
8.  Start the Angular development server.

Never commit `.env` files, database passwords, JWT secrets, or API
credentials. Commit an `.env.example` containing placeholder values
only.

## 11. Security Principles

-   Hash passwords using Argon2id or bcrypt.
-   Keep refresh tokens in appropriately configured HTTP-only, secure
    cookies.
-   Use short-lived access tokens and refresh-token rotation.
-   Protect cookie-authenticated state-changing requests against CSRF.
-   Configure CORS for known frontend origins.
-   Apply request validation, rate limiting, and secure HTTP headers.
-   Enforce tenant membership and permissions on the server.
-   Avoid exposing secrets or sensitive data in logs.
-   Use parameterized database access through Prisma.
-   Test tenant isolation for every tenant-owned resource.

## 12. Project Roadmap

See [`plan.md`](./plan.md) for the detailed seven-week development plan,
milestones, and acceptance criteria.

## 13. Definition of Done

The MVP is considered complete when: - A platform administrator can
manage organizations. - An organization can manage its own members. - A
user can belong to multiple organizations. - Tenant-owned records are
isolated at the API and database-access layers. - Roles and permissions
are enforced by the backend. - Projects and tasks can be managed within
a tenant. - Subscription limits are enforced. - Important actions are
recorded in audit logs. - Automated tests verify authorization and
cross-tenant isolation. - The application can be run locally using
documented setup steps.

## 14. Scope Boundaries

This is a learning and company-demonstration POC, not a claim of
production certification. Before production use, perform a formal
security review, load testing, backup and recovery testing, monitoring
setup, deployment hardening, and privacy/compliance review.
