# Paginate the admin job moderation queue

**Priority:** P2 - administration

## Problem

The admin jobs page requests `/api/jobs` without a page parameter and has no pagination controls. The API returns a limited page, which can hide pending job submissions outside the first page.

## Expected outcome

Let administrators review every submitted job without weakening approval permissions.

## Acceptance criteria

- The admin page consumes the jobs endpoint pagination metadata.
- Add previous/next controls and a clear pending-versus-approved filter.
- Approval updates the correct job and does not cause unrelated rows to disappear.
- Tests verify that only administrators can approve jobs and that all pages are reachable.

## Areas

- `client/app/admin/jobs/page.js`
- `server/src/controllers/job.controller.js`
- `server/src/routes/job.routes.js`
