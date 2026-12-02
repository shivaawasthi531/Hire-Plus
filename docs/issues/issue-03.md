# Preserve application history when a student withdraws

**Priority:** P2 - records and reporting

## Problem

`DELETE /api/applications/:id` permanently deletes a student's application. This removes its status history and can change historical placement reports.

## Expected outcome

Represent withdrawal as an explicit application lifecycle event rather than erasing the record.

## Acceptance criteria

- Choose and document a withdrawal representation, such as a `withdrawn` status or a `withdrawnAt` field.
- Students can withdraw only their own eligible applications.
- Withdrawn applications remain available to authorized reporting and audit views.
- Placement statistics exclude withdrawn applications according to the documented policy.
- Tests cover withdrawal, repeated withdrawal, and ownership checks.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/models/Application.js`
- `server/src/controllers/admin.controller.js`
- `client/app/student/applications/page.js`
