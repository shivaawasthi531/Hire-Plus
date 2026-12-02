# Validate production environment settings before listening

**Priority:** P1 - deployment safety

## Problem

The server validates MongoDB configuration at connection time and JWT secrets when issuing tokens, but other production settings can remain at development defaults until users encounter failures.

## Expected outcome

Fail fast with actionable, non-secret configuration errors for unsafe or incomplete production settings.

## Acceptance criteria

- Validate required production secrets, allowed client origins, cookie settings, and port format before listening.
- Reject known placeholder secrets and identical access/refresh secrets in production.
- Keep optional JSearch configuration optional when external search is disabled.
- Never print secret values in startup errors.
- Add tests for valid development and invalid production configurations.

## Areas

- `server/server.js`
- `server/src/controllers/auth.controller.js`
- `server/src/app.js`
- `server/.env.example`
