# Make refresh-token rotation safe across browser tabs

**Priority:** P2 - session reliability

## Problem

Refresh tokens are rotated by replacing a single stored token hash. The Axios client coalesces refresh calls within one tab, but separate tabs can submit the same refresh token concurrently and race while replacing the hash and cookies.

## Expected outcome

Concurrent refreshes should not unpredictably invalidate the user's session.

## Acceptance criteria

- Define how concurrent refreshes are handled, including reuse of a token already rotated by another request.
- Update stored token state atomically or use another documented race-safe strategy.
- Preserve rejection of expired, revoked, or replayed tokens according to the chosen policy.
- Add tests that issue concurrent refresh requests and verify the resulting session behavior.

## Areas

- `server/src/controllers/auth.controller.js`
- `server/src/models/User.js`
- `client/lib/api.js`
