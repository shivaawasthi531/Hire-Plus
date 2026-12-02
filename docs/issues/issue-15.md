# Audit administrative approval and blocking actions

**Priority:** P2 - accountability

## Problem

Recruiter approvals, job approvals, and user blocks update current records, but there is no durable record of which administrator made a change or when it happened.

## Expected outcome

Record administrative state changes for later review and support investigations.

## Acceptance criteria

- Persist actor, target, action, previous value, new value, and timestamp.
- Do not include passwords, tokens, or other secrets in audit records.
- Provide a read-only admin endpoint with pagination and access checks.
- Tests verify that mutations create one audit event and non-admins cannot read the log.

## Areas

- `server/src/controllers/admin.controller.js`
- `server/src/controllers/job.controller.js`
- `server/src/routes/admin.routes.js`
- `server/src/models/`
