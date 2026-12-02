# Rate-limit external job recommendations

**Priority:** P2 - provider quota protection

## Problem

The authenticated JSearch recommendations endpoint has no route-specific rate limit. The service caches identical queries, but a student can send many distinct queries and consume the RapidAPI quota.

## Expected outcome

Apply a documented per-user or per-IP limit to external recommendations without limiting ordinary campus-job browsing.

## Acceptance criteria

- Recommendation requests are limited over a configurable window.
- Exceeded limits return the standard JSON error shape and HTTP 429.
- The limiter is applied only to the external provider endpoint.
- Tests verify allowed requests, limit responses, and that cached requests still behave correctly.

## Areas

- `server/src/routes/job.routes.js`
- `server/src/services/jsearch.service.js`
- `server/src/controllers/job.controller.js`
