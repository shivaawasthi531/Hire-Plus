# Apply the job-type filter to external search results

**Priority:** P2 - search consistency

## Problem

The student jobs form includes a job-type filter for portal listings, but external JSearch requests only receive the query and location. External results therefore ignore the selected type and can contradict the active filters.

## Expected outcome

Make external-results filtering behavior clear and consistent with the search controls.

## Acceptance criteria

- Pass a validated job type to JSearch if the provider supports it, or filter normalized results locally.
- If external results cannot honor a filter, label that section clearly instead of implying it does.
- Reset or reload results when the active type changes.
- Add tests for supported and unsupported type values.

## Areas

- `client/app/student/jobs/page.js`
- `server/src/routes/job.routes.js`
- `server/src/controllers/job.controller.js`
- `server/src/services/jsearch.service.js`
