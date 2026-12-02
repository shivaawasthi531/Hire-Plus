# Add API tests for ownership and role boundaries

**Priority:** P1 - authorization regression prevention

## Problem

There are no API-level tests for job ownership, application privacy, or administrator-only actions. These rules are distributed across route middleware and controller checks.

## Expected outcome

Protect core role and ownership guarantees with repeatable API tests.

## Acceptance criteria

- A recruiter cannot view, update, delete, or manage applicants for another recruiter's job.
- A student can only read or withdraw their own applications.
- Only administrators can approve jobs, approve recruiters, block accounts, or read admin statistics.
- Tests cover both allowed and denied responses and verify no denied request mutates data.
- The test setup does not require live third-party APIs.

## Areas

- `server/test/`
- `server/src/routes/job.routes.js`
- `server/src/routes/application.routes.js`
- `server/src/routes/admin.routes.js`
