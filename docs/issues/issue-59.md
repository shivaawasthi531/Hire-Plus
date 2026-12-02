# Support pagination for external JSearch results

**Priority:** P3 - external search usability

## Problem

The JSearch request always asks for one provider page, and the recommendations response contains only a jobs array. Students cannot browse later external results when the provider has more matches.

## Expected outcome

Expose bounded external-result pagination while respecting provider quota and rate limits.

## Acceptance criteria

- Define a maximum provider page count and validate requested page values.
- Include pagination metadata in the response without changing existing result fields.
- Include page in cache keys and avoid duplicate requests for the same page.
- Show loading and navigation states in the student jobs interface.
- Test bounds, cache behavior, and provider errors.

## Areas

- `server/src/services/jsearch.service.js`
- `server/src/controllers/job.controller.js`
- `server/src/routes/job.routes.js`
- `client/app/student/jobs/page.js`
