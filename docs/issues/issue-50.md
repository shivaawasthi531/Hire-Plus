# Make sign-out navigation resilient to API failure

**Priority:** P2 - session usability

## Problem

The navbar navigates home only after `logout()` resolves. If the logout request fails, local user state is cleared in `finally`, but the rejected promise prevents the redirect and can leave the user on a protected page.

## Expected outcome

Always complete the local sign-out experience while clearly reporting whether server-side revocation succeeded.

## Acceptance criteria

- Clear local user state and navigate away from protected pages even when the API is unreachable.
- Do not claim server-side revocation succeeded when it did not.
- Define retry behavior for revoking the refresh session.
- Test successful logout, API failure, and subsequent protected-route behavior.

## Areas

- `client/context/AuthContext.js`
- `client/components/Navbar.js`
- `client/lib/api.js`
