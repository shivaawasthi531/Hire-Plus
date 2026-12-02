# Add a password-change flow

**Priority:** P2 - account security

## Problem

The authentication API supports registration, login, refresh, and logout, but users have no authenticated way to change a password.

## Expected outcome

Let a signed-in user change their password after proving knowledge of the current password.

## Acceptance criteria

- Validate the current password and enforce the existing password length limits.
- Hash the new password using the existing User model hook.
- Revoke refresh sessions after a successful change and require a new login.
- Never return or log password values.
- Test incorrect current passwords, valid changes, and session revocation.

## Areas

- `server/src/routes/auth.routes.js`
- `server/src/controllers/auth.controller.js`
- `server/src/models/User.js`
- `client/app/`
