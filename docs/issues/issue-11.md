# Validate and cap job-list query parameters

**Priority:** P2 - API reliability

## Problem

`GET /api/jobs` does not apply route-level validation to `page`, `limit`, `type`, `q`, or `location`. The controller clamps the limit and bounds search strings, but an arbitrarily large page can still produce an expensive skip, and unsupported types silently return no results.

## Expected outcome

Reject malformed or unreasonable list queries consistently before database work.

## Acceptance criteria

- Validate positive integer page values and enforce a documented maximum limit.
- Validate `type` against the supported job types.
- Bound search and location lengths through the existing validation middleware.
- Return the standard validation response for invalid values.
- Tests cover non-numeric, repeated, huge, and unsupported query values.

## Areas

- `server/src/routes/job.routes.js`
- `server/src/controllers/job.controller.js`
- `server/src/middleware/requestValidation.js`
