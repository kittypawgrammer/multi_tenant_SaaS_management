# Multi-Tenant SaaS Platform --- Development Plan

## 1. Project Direction

**Project:** Multi-Tenant SaaS Management Platform\
**Goal:** Build a company-ready POC demonstrating multi-tenancy,
database design, authentication, authorization, and scalable backend
practices.

### Selected decisions

  Area                   Decision
  ---------------------- --------------------------------------------------
  Frontend               Angular 17+
  Backend                Node.js + Express.js
  Database               PostgreSQL
  ORM                    Prisma
  Tenant architecture    Shared database + shared schema
  Main domain            Organizations, users, roles, projects, and tasks
  Authentication         JWT access token + rotating refresh token
  Initial architecture   Modular monolith
  Target timeline        7 weeks

The timeline is a target, not a fixed deadline. Prioritize tenant
isolation and authorization correctness over adding features quickly.

## 2. Product Scope

### Platform-level capabilities

-   Super Admin can create and manage tenants.
-   Super Admin can activate or suspend tenants.
-   Super Admin can view platform-level statistics.
-   Super Admin can define subscription plans.

### Tenant-level capabilities

-   Tenant Admin can manage organization profile and members.
-   Tenant Admin can invite users.
-   Users can belong to multiple tenants.
-   Members can switch their active organization.
-   Roles and permissions control what each member can do.
-   Members can manage permitted projects and tasks.
-   Authorized users can view tenant audit logs and usage analytics.

### Out of scope for the first MVP

-   Real payment gateway integration.
-   Microservices.
-   Separate database per tenant.
-   Custom tenant domains.
-   Native mobile application.
-   Complex workflow automation.
-   Enterprise SSO / SAML.

These can be considered after the core system is secure and tested.

## 3. Architecture Principles

1.  Use a modular monolith: one backend deployment, separated into
    feature modules.
2.  Keep controllers thin; business rules belong in services.
3.  Validate all incoming request data.
4.  Resolve tenant context on the server from authenticated identity and
    verified membership.
5.  Scope every tenant-owned database operation by tenant.
6.  Use database constraints and indexes to reinforce application rules.
7.  Write tests for authorization and cross-tenant access from the
    beginning.
8.  Add Redis, background jobs, and advanced infrastructure only when
    the core workflow is stable.

## 4. Seven-Week Roadmap

## Week 1 --- Requirements, architecture, and project setup

### Tasks

-   Finalize MVP requirements and user journeys.
-   Draw system architecture and initial ER diagram.
-   Create Git repository and frontend/backend folders.
-   Create Angular application.
-   Create Express application.
-   Configure environment variables and centralized error handling.
-   Set up PostgreSQL.
-   Install and configure Prisma.
-   Create initial Prisma schema and run the first migration.
-   Add a health-check endpoint.

### Deliverables

-   Running Angular application.
-   Running Express API.
-   PostgreSQL connection working.
-   Prisma migration working.
-   Initial architecture and ER diagram documented.

### Acceptance criteria

-   Frontend can call the backend health endpoint.
-   Backend can connect to PostgreSQL.
-   Database migrations can be run from a clean database.
-   Secrets are stored in environment variables, not source control.

## Week 2 --- Authentication and user foundation

### Tasks

-   Design user and refresh-token tables.
-   Implement user registration and login.
-   Hash passwords using Argon2id or bcrypt.
-   Issue short-lived access tokens.
-   Implement refresh-token rotation and revocation.
-   Store refresh tokens securely; use HTTP-only cookies with
    appropriate Secure and SameSite settings.
-   Implement logout.
-   Add authentication middleware.
-   Build Angular login and registration pages.
-   Add Angular HTTP interceptor and authentication guard.

### Deliverables

-   Working registration and login.
-   Protected API endpoints.
-   Refresh and logout flows.
-   Basic authentication UI.

### Acceptance criteria

-   Invalid credentials are rejected.
-   Passwords are never stored in plain text.
-   Expired or invalid access tokens cannot access protected endpoints.
-   Refresh tokens can be rotated and revoked.
-   Cookie-based refresh flow is protected against CSRF.

## Week 3 --- Tenant management and tenant isolation

### Tasks

-   Create `tenants` and `tenant_users` models.
-   Define tenant creation and onboarding flow.
-   Implement tenant membership.
-   Implement active-tenant selection/switching.
-   Build tenant-context middleware.
-   Verify that the authenticated user belongs to the selected tenant.
-   Scope tenant-owned service queries by the verified tenant ID.
-   Add tenant-specific indexes and relevant composite constraints.
-   Build organization creation and workspace selection UI.
-   Write cross-tenant access tests.

### Deliverables

-   Organization creation and management.
-   Tenant membership.
-   Workspace switching.
-   Tenant-scoped API access.

### Acceptance criteria

-   A user cannot select a tenant they do not belong to.
-   Tenant A cannot read, update, or delete Tenant B's records.
-   Changing an ID in a request does not bypass tenant checks.
-   Automated tests cover both allowed and denied cross-tenant access.

**This is the most important milestone. Do not move forward with
business modules until tenant isolation is reliable.**

## Week 4 --- Roles and permissions (RBAC)

### Tasks

-   Create roles, permissions, and role-permission relationships.
-   Define initial roles: `SUPER_ADMIN`, `TENANT_ADMIN`, `MANAGER`, and
    `EMPLOYEE`.
-   Define permissions such as `user.create`, `project.view`, and
    `task.assign`.
-   Implement permission-checking middleware.
-   Add role and permission management APIs.
-   Build Angular role and permission screens.
-   Build navigation that reflects the user's permissions.
-   Test privilege escalation and tenant boundary cases.

### Deliverables

-   Role management.
-   Permission management.
-   Protected API operations.
-   Permission-aware frontend navigation.

### Acceptance criteria

-   Users cannot perform actions without the required permission.
-   A tenant administrator cannot grant platform-wide Super Admin
    privileges.
-   Permission checks are enforced by the backend, not just hidden in
    the UI.
-   Role assignments are scoped to the correct tenant.

## Week 5 --- Projects, tasks, and invitations

### Tasks

-   Design project, project-member, and task tables.
-   Implement project CRUD APIs.
-   Implement project membership.
-   Implement task creation, assignment, status, priority, and due
    dates.
-   Enforce tenant scope in all project and task operations.
-   Implement invitation creation, expiry, and acceptance.
-   Add email delivery using a development email service or a safe local
    test setup.
-   Build Angular project, task, and member screens.

### Deliverables

-   Tenant-scoped project management.
-   Task assignment and status management.
-   Member invitations.
-   Working project and task UI.

### Acceptance criteria

-   Projects and tasks cannot be accessed across tenants.
-   Only permitted members can manage a project.
-   Invitations expire and cannot be reused after acceptance.
-   Invalid task assignments are rejected.

## Week 6 --- Subscriptions, usage limits, and audit logs

### Tasks

-   Create plans and subscriptions.
-   Define plan limits, such as maximum users and projects.
-   Implement server-side usage checks before creating resources.
-   Implement plan assignment and simulated upgrade/downgrade flows.
-   Create audit-log model and logging service.
-   Record important events: login, invitation, member changes, project
    changes, role changes, and subscription changes.
-   Add tenant-level usage summary APIs.
-   Build subscription and audit-log UI.

### Deliverables

-   Plan management.
-   Subscription assignment.
-   Usage-limit enforcement.
-   Audit history.

### Acceptance criteria

-   A tenant cannot exceed its plan limits through direct API calls.
-   Subscription status and expiry are checked on the backend.
-   Audit events include actor, tenant, action, resource, and timestamp.
-   Sensitive information such as passwords and raw tokens is never
    written to audit logs.

## Week 7 --- Analytics, testing, hardening, and demo

### Tasks

-   Build platform-level and tenant-level dashboard APIs.
-   Add dashboard charts and usage summaries.
-   Add database indexes based on actual query patterns.
-   Review slow queries with PostgreSQL `EXPLAIN ANALYZE`.
-   Add API integration and authorization tests.
-   Test concurrent and invalid requests.
-   Review CORS, cookies, validation, rate limits, and security headers.
-   Add Docker Compose for repeatable local setup.
-   Document environment configuration, migrations, and startup steps.
-   Prepare a manager demonstration.

### Deliverables

-   Platform dashboard.
-   Tenant dashboard.
-   Automated test suite.
-   Docker-based local setup.
-   Project documentation and demo scenarios.

### Acceptance criteria

-   Main user journeys work end to end.
-   Tenant isolation tests pass.
-   Permission tests pass.
-   Database migrations work from a clean environment.
-   Another developer can follow the README to run the project.
-   Known limitations and future improvements are documented.

## 5. Initial Database Design Checklist

Create and review these entities before implementing the feature
modules.

  ------------------------------------------------------------------------
  Entity                  Purpose                  Tenant-owned?
  ----------------------- ------------------------ -----------------------
  `tenants`               Organization/workspace   No
                          records                  

  `users`                 Global user identities   No

  `tenant_users`          User membership in an    Yes
                          organization             

  `roles`                 Role definitions         Usually yes; platform
                                                   roles are separate

  `permissions`           Permission catalogue     Usually global

  `role_permissions`      Permissions assigned to  Depends on role scope
                          roles                    

  `projects`              Organization projects    Yes

  `project_members`       Project membership       Yes

  `tasks`                 Project tasks            Yes

  `plans`                 Subscription plan        No
                          definitions              

  `subscriptions`         Tenant subscription      Yes

  `invitations`           Pending organization     Yes
                          invitations              

  `refresh_tokens`        User session refresh     User-scoped
                          records                  

  `audit_logs`            Tenant and platform      Depends on event scope
                          activity records         
  ------------------------------------------------------------------------

Design considerations: - Use foreign keys for relationships. - Use
composite unique constraints where uniqueness is tenant-specific. - Add
indexes to tenant-scoped query patterns. - Ensure related records belong
to the same tenant. - Consider soft deletion for selected business
records, with clear retention rules. - Decide whether users can have
different roles in different tenants; this project should support that
through `tenant_users`.

## 6. API Planning

Use a versioned API prefix such as `/api/v1`.

### Authentication

-   `POST /api/v1/auth/register`
-   `POST /api/v1/auth/login`
-   `POST /api/v1/auth/refresh`
-   `POST /api/v1/auth/logout`
-   `POST /api/v1/auth/forgot-password`
-   `POST /api/v1/auth/reset-password`

### Tenants and memberships

-   `POST /api/v1/tenants`
-   `GET /api/v1/tenants`
-   `GET /api/v1/tenants/:tenantId`
-   `PATCH /api/v1/tenants/:tenantId`
-   `GET /api/v1/tenants/:tenantId/members`
-   `POST /api/v1/tenants/:tenantId/invitations`
-   `POST /api/v1/invitations/accept`

### Roles and permissions

-   `GET /api/v1/roles`
-   `POST /api/v1/roles`
-   `PATCH /api/v1/roles/:roleId`
-   `GET /api/v1/permissions`
-   `PUT /api/v1/roles/:roleId/permissions`

### Projects and tasks

-   `GET /api/v1/projects`
-   `POST /api/v1/projects`
-   `GET /api/v1/projects/:projectId`
-   `PATCH /api/v1/projects/:projectId`
-   `DELETE /api/v1/projects/:projectId`
-   `GET /api/v1/projects/:projectId/tasks`
-   `POST /api/v1/projects/:projectId/tasks`

### Subscriptions and audit logs

-   `GET /api/v1/plans`
-   `GET /api/v1/subscriptions/current`
-   `POST /api/v1/subscriptions`
-   `GET /api/v1/audit-logs`

These are planning endpoints. Final request/response contracts,
pagination, filtering, and error formats should be documented in
Swagger.

## 7. Key Security and Testing Scenarios

### Tenant isolation

-   Tenant A user requests Tenant B project by ID.
-   Tenant A user attempts to update or delete Tenant B task.
-   User selects a tenant they do not belong to.
-   A project is assigned a member from another tenant.
-   A nested resource ID belongs to another tenant.

Expected result: deny access without revealing another tenant's private
data.

### Authorization

-   Employee tries to create a user.
-   Manager tries to change tenant subscription.
-   Tenant Admin attempts to grant a platform-only role.
-   User attempts an operation after their membership is deactivated.

Expected result: backend permission checks reject unauthorized actions.

### Authentication

-   Invalid or expired access token.
-   Reused or revoked refresh token.
-   Logout followed by refresh attempt.
-   Invalid password-reset token.
-   Disabled account attempts to log in.

### Database integrity

-   Duplicate tenant slug.
-   Duplicate membership.
-   Project and task relationships with mismatched tenant IDs.
-   Concurrent attempts to exceed a plan limit.

## 8. Optional Advanced Enhancements

Only begin these after the MVP works.

  -----------------------------------------------------------------------
  Enhancement             Technology / concept    Benefit
  ----------------------- ----------------------- -----------------------
  Row-level security      PostgreSQL RLS          Additional
                                                  database-level tenant
                                                  isolation

  Caching                 Redis                   Reduce repeated reads

  Background processing   BullMQ                  Asynchronous
                                                  invitations and
                                                  reminders

  Rate limiting           Express middleware /    API abuse protection
                          Redis                   

  Tenant domains          DNS + reverse proxy     Organization-specific
                                                  URLs

  Payment integration     Payment provider        Real subscription
                                                  payments

  Observability           Structured logs and     Easier troubleshooting
                          metrics                 

  Performance testing     k6 or Artillery         Measure API performance
  -----------------------------------------------------------------------

## 9. Manager Demo Scenario

Prepare two organizations and demonstrate the following:

1.  Super Admin creates ABC Technologies and XYZ Solutions.
2.  ABC Admin invites an employee and creates a project.
3.  XYZ Admin creates its own project and members.
4.  Log in as an ABC employee and show only ABC's data.
5.  Attempt to access an XYZ project using its ID; the API must deny
    access.
6.  Show how the same user can belong to two organizations with
    different roles.
7.  Demonstrate that an employee cannot perform an admin-only action.
8.  Set a plan limit and show that the API blocks creation beyond the
    limit.
9.  Show the audit log for organization activity.
10. Show platform and tenant dashboards.

## 10. Working Method

For each phase:

1.  Understand the requirement and the concept.
2.  Design the database changes.
3.  Define API request and response contracts.
4.  Implement backend validation, authorization, and business logic.
5.  Test APIs before connecting the frontend.
6.  Implement the Angular UI.
7.  Test positive, negative, and tenant-isolation scenarios.
8.  Update documentation.

Do not build the entire application in one large coding step. Complete
and verify one module before moving to the next.

## 11. Progress Tracker

-   [ ] Week 1 --- Requirements, architecture, setup, and initial
    database
-   [ ] Week 2 --- Authentication and user foundation
-   [ ] Week 3 --- Tenant management and isolation
-   [ ] Week 4 --- Roles and permissions
-   [ ] Week 5 --- Projects, tasks, and invitations
-   [ ] Week 6 --- Subscriptions, usage limits, and audit logs
-   [ ] Week 7 --- Analytics, testing, hardening, and demo

## 12. Success Criteria

The POC succeeds when it demonstrates more than CRUD operations: -
Secure multi-tenant data isolation. - Membership-aware tenant
switching. - Backend-enforced role and permission checks. - Relational
database design with meaningful constraints and indexes. -
Transaction-safe business operations. - Automated security and
integration tests. - Repeatable setup and migration process. - A clear
end-to-end demonstration for the manager.
