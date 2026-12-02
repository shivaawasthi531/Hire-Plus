# Cancel stale requests when users navigate or change searches

**Priority:** P2 - client reliability

## Problem

Several data-loading effects do not cancel or ignore older requests. A slow response for a previous job ID or search query can overwrite results after the user has navigated to a different item.

## Expected outcome

Ensure each page displays data only for its current route and active query.

## Acceptance criteria

- Use Axios cancellation or an active-request guard for route- and query-dependent requests.
- Cancel outstanding requests on unmount or when their parameters change.
- Do not show cancellation as a user-facing failure.
- Test rapid query changes and navigation between job IDs.

## Areas

- `client/app/student/jobs/page.js`
- `client/app/student/jobs/[id]/page.js`
- `client/app/recruiter/jobs/[jobId]/applicants/page.js`
- `client/lib/api.js`
