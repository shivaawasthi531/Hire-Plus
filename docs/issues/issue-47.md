# Document and test MongoDB backup restoration

**Priority:** P2 - data recovery

## Problem

The project has local setup instructions but no documented backup and restore procedure for user accounts, applications, job approvals, and related collections.

## Expected outcome

Provide an operator runbook for recovering production data and verify the steps on a non-production database.

## Acceptance criteria

- Document backup cadence, retention, encryption, access controls, and recovery objectives.
- Include restore commands and a verification checklist without embedding production credentials.
- Test restore into an isolated database and confirm core collections and indexes exist.
- Clarify how uploaded resumes are backed up alongside MongoDB records.

## Areas

- `README.md`
- `server/src/config/db.js`
- `server/src/models/`
- `server/src/middleware/uploadResume.js`
