# Protect cookie-authenticated mutations against cross-site requests

**Priority:** P1 - security hardening

## Problem

Production auth cookies use `SameSite=None`. Credentialed CORS limits which origins can read responses, but the project should also define and test how state-changing requests reject cross-site submissions.

## Expected outcome

Add an explicit CSRF defense for cookie-authenticated mutations without breaking the deployed frontend.

## Acceptance criteria

- Document the production threat model and chosen defense.
- Validate a CSRF token or enforce a strict trusted-origin policy on state-changing routes.
- Keep health checks and safe read-only requests unaffected.
- Add tests for trusted requests, missing tokens, and untrusted origins.

## Areas

- `server/src/app.js`
- `server/src/controllers/auth.controller.js`
- `server/.env.example`
