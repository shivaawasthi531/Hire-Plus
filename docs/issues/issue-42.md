# Publish an OpenAPI contract for the backend

**Priority:** P2 - API maintainability

## Problem

The README documents endpoints, but there is no machine-readable API contract for request schemas, response shapes, authentication, and error codes.

## Expected outcome

Maintain an OpenAPI specification that can be used to review and validate the API contract.

## Acceptance criteria

- Describe every current route, role requirement, request field, and response envelope.
- Document access/refresh cookie behavior without including secrets.
- Add a validation step that detects malformed or stale specification changes.
- Keep the README endpoint reference aligned with the specification.
- Provide a local way to preview the API docs without exposing production credentials.

## Areas

- `server/src/routes/`
- `server/src/controllers/`
- `README.md`
- `server/package.json`
