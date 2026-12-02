# Keep student job filters in the URL

**Priority:** P3 - search usability

## Problem

The job search filters and page are kept only in component state. Refreshing or sharing the page loses the student's search query, location, type, and page position.

## Expected outcome

Represent the active search state in URL search parameters.

## Acceptance criteria

- Encode and restore query, location, type, and page using validated URL parameters.
- Keep browser back/forward navigation in sync with filter state.
- Do not put personal profile data or secrets in the URL.
- Test direct links, refresh, parameter changes, and invalid values.

## Areas

- `client/app/student/jobs/page.js`
- `server/src/routes/job.routes.js`
