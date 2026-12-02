# Improve mobile navigation keyboard semantics

**Priority:** P3 - accessibility

## Problem

The mobile navigation toggle changes menu visibility but does not expose `aria-expanded` or `aria-controls`, and there is no documented keyboard behavior for closing the menu.

## Expected outcome

Make the responsive navigation state understandable and operable for keyboard and screen-reader users.

## Acceptance criteria

- Connect the toggle to the menu with stable IDs and accurate `aria-expanded`.
- Support Escape to close the menu and return focus to the toggle.
- Preserve the current close-on-navigation behavior.
- Verify focus order at mobile and desktop breakpoints.

## Areas

- `client/components/Navbar.js`
- `client/app/globals.css`
