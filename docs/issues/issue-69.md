# Add an accessible password visibility toggle

**Priority:** P3 - form usability

## Problem

Login and registration password fields cannot be temporarily revealed, making long passwords harder to enter accurately on mobile and assistive-device workflows.

## Expected outcome

Provide a keyboard-accessible show/hide control without weakening password handling.

## Acceptance criteria

- Add a button with an accessible label and pressed state.
- Keep password values out of logs, URLs, and persisted browser storage.
- Preserve password-manager autocomplete behavior.
- Test toggling, keyboard activation, and form submission.

## Areas

- `client/app/login/page.js`
- `client/app/register/page.js`
- `client/components/`
