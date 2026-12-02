# Paginate recruiter job posts

**Priority:** P2 - usability

## Problem

The recruiter jobs page requests `/api/jobs` without a page parameter. The API defaults to a limited page, but the UI has no pagination controls, so older job posts are not reachable from this screen.

## Expected outcome

Let recruiters browse every job they own, page by page.

## Acceptance criteria

- The page consumes the existing pagination metadata from `GET /api/jobs`.
- Previous/next controls disable correctly at the first and last pages.
- Create, edit, applicant-review, and delete actions continue to use the selected job's ID.
- A failed page request shows an error without silently replacing the current list.

## Areas

- `client/app/recruiter/jobs/page.js`
- `server/src/controllers/job.controller.js`
