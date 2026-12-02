# Add structured request logging and correlation IDs

**Priority:** P2 - operations

## Problem

The server logs database startup and selected provider errors, but normal API requests have no correlation identifier. Production failures are difficult to trace across middleware and controllers.

## Expected outcome

Emit structured, privacy-safe request logs that can be correlated with client-visible errors.

## Acceptance criteria

- Assign or validate a request ID for each API request and return it in a response header.
- Log method, route template, status, duration, and request ID.
- Redact cookies, authorization data, passwords, resume contents, and sensitive query values.
- Avoid logging full request bodies by default.
- Test request ID propagation and redaction.

## Areas

- `server/src/app.js`
- `server/src/middleware/errorHandler.js`
- `server/src/services/jsearch.service.js`
