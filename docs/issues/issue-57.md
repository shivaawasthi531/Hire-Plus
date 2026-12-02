# Search and filter recruiter applicants

**Priority:** P3 - recruiter workflow

## Problem

The applicant page renders a single list and offers no client-side or server-side search by candidate name, branch, or application status. Reviewing a large pool requires scanning every card.

## Expected outcome

Help recruiters find candidates without changing the underlying application records.

## Acceptance criteria

- Add validated filters for status, branch, and candidate name.
- Combine filters with pagination without leaking applicants from other jobs.
- Preserve resume authorization and ownership checks.
- Provide a clear way to reset filters and show a useful empty state.
- Test combined filters and cross-job access boundaries.

## Areas

- `server/src/routes/application.routes.js`
- `server/src/controllers/application.controller.js`
- `client/app/recruiter/jobs/[jobId]/applicants/page.js`
