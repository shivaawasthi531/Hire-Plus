# Report database readiness separately from process health

**Priority:** P2 - deployment reliability

## Problem

`/api/health` always reports that the API is running and does not report MongoDB connection state. A deployment monitor can consider the service ready while database-backed requests are failing.

## Expected outcome

Expose a lightweight readiness check that reflects database availability while keeping a separate process liveness check.

## Acceptance criteria

- Keep liveness independent of MongoDB so orchestrators can distinguish process health.
- Make readiness return a non-success status when MongoDB is not usable.
- Do not leak connection strings or database error details.
- Document the endpoints and add tests for connected and disconnected states.

## Areas

- `server/src/app.js`
- `server/src/config/db.js`
- `server/server.js`
