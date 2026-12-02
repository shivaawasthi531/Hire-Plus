# Paginate student application history

**Priority:** P2 - scalability

## Problem

`GET /api/applications/my` loads every application for the student, and the applications page renders the full result in one list. Long-term users can receive increasingly large responses and slow page renders.

## Expected outcome

Return a bounded page of applications and let students navigate their history.

## Acceptance criteria

- The endpoint accepts validated `page` and `limit` parameters with a safe maximum.
- The response includes the existing application data plus page, limit, total, and page-count metadata.
- The UI provides previous/next controls and handles empty and out-of-range pages.
- Existing ordering by newest application is preserved.
- Tests verify page boundaries and that one student's results never include another student's applications.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/routes/application.routes.js`
- `client/app/student/applications/page.js`
