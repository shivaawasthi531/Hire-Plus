# Redact upstream error bodies from JSearch logs

**Priority:** P2 - operational safety

## Problem

When JSearch returns a non-success status, the service logs part of the upstream response body directly. Provider error bodies can change format and may include request details that should not be copied into application logs.

## Expected outcome

Keep enough diagnostic context to debug provider failures without logging raw response content.

## Acceptance criteria

- Log status, configured host/path, and a request correlation identifier.
- Do not log API keys, cookies, user data, or raw provider response bodies.
- Keep public API messages actionable but provider-neutral.
- Add tests or logger assertions that verify sensitive values are not emitted.

## Areas

- `server/src/services/jsearch.service.js`
- `server/src/middleware/errorHandler.js`
