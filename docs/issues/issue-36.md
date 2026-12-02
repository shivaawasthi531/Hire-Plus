# Verify student email addresses

**Priority:** P2 - account trust

## Problem

Student accounts become active immediately after registration, without confirming ownership of the supplied email address. This weakens account recovery and campus-account trust.

## Expected outcome

Add an optional, configurable email-verification flow before students can use application features.

## Acceptance criteria

- Define whether verification is mandatory and which domains or account types are allowed.
- Use one-time, expiring verification tokens stored only as hashes.
- Rate-limit resend requests and avoid exposing tokens in logs or API responses.
- Show verification state and resend feedback in the client.
- Test expiry, replay, and unverified-user authorization behavior.

## Areas

- `server/src/controllers/auth.controller.js`
- `server/src/middleware/auth.js`
- `server/src/models/User.js`
- `client/app/register/page.js`
- `client/context/AuthContext.js`
