# Surface authentication bootstrap failures in the client

**Priority:** P2 - session reliability

## Problem

`refreshUser` catches every `/auth/me` failure, clears the user, and returns `null`. Network or server outages are therefore indistinguishable from an unauthenticated session and can make users think their account was signed out.

## Expected outcome

Represent unauthenticated, loading, and temporarily unavailable states distinctly.

## Acceptance criteria

- Preserve a deliberate signed-out state for 401/403 responses.
- Show a recoverable error for network and server failures.
- Provide a retry action without entering an infinite refresh loop.
- Keep protected API authorization authoritative on the server.
- Test initial load success, signed-out, blocked-account, and network-failure cases.

## Areas

- `client/context/AuthContext.js`
- `client/lib/api.js`
- `client/components/Navbar.js`
