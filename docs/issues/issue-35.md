# Implement a secure password-reset workflow

**Priority:** P2 - account recovery

## Problem

Users who forget their password have no recovery endpoint and must rely on an administrator or database access.

## Expected outcome

Provide a time-limited, one-time password-reset flow using a server-side email delivery adapter.

## Acceptance criteria

- Store only a hash of each reset token and enforce a short expiration.
- Use a generic response that does not reveal whether an email account exists.
- Invalidate outstanding refresh sessions after a successful reset.
- Rate-limit reset requests and never log raw tokens.
- Test expiry, replay, unknown email, and successful reset behavior.

## Areas

- `server/src/routes/auth.routes.js`
- `server/src/controllers/auth.controller.js`
- `server/src/models/User.js`
- `server/src/config/`
- `server/.env.example`
