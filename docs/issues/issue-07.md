# Paginate recruiter applicant lists

**Priority:** P2 - scalability

## Problem

`GET /api/applications/job/:jobId` retrieves every application for a job, and the applicants page renders all candidates at once. Large applicant pools can cause slow requests and an unwieldy review screen.

## Expected outcome

Provide bounded, navigable applicant pages while preserving the recruiter ownership check.

## Acceptance criteria

- Validate `page` and `limit`, and return total/page metadata.
- Keep the recruiter restricted to jobs they own; retain the documented admin behavior.
- Add previous/next controls and preserve newest-first ordering.
- Status changes and resume links continue to target the correct application across pages.
- Tests cover paging and cross-recruiter access rejection.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/routes/application.routes.js`
- `client/app/recruiter/jobs/[jobId]/applicants/page.js`
