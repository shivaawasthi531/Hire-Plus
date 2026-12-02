# Define retention and deletion rules for account data

**Priority:** P2 - privacy operations

## Problem

The portal stores profile details, application history, and resume files, but there is no documented retention policy or workflow for removing data when an account is closed or retention expires.

## Expected outcome

Define a consistent data lifecycle that preserves legitimate application records while removing data that no longer needs to be retained.

## Acceptance criteria

- Document retention periods and deletion rules for accounts, applications, audit records, and resumes.
- Define how saved application resume snapshots are handled.
- Provide a controlled deletion or anonymization workflow with authorization and audit logging.
- Test that retained records cannot expose deleted users' personal data beyond the documented policy.

## Areas

- `server/src/models/User.js`
- `server/src/models/Application.js`
- `server/src/controllers/auth.controller.js`
- `server/src/controllers/application.controller.js`
- `server/src/middleware/uploadResume.js`
