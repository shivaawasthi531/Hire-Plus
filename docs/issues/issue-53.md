# Complete keyboard focus management for the profile modal

**Priority:** P2 - accessibility

## Problem

The profile-completion dialog declares `aria-modal`, but does not trap focus inside the dialog, restore focus when it closes, or define Escape-key behavior. Keyboard users may navigate to controls behind the modal.

## Expected outcome

Make the required profile-completion dialog usable with keyboard and assistive technology.

## Acceptance criteria

- Keep Tab and Shift+Tab navigation inside the dialog while open.
- Restore focus to the prior element after the dialog closes.
- Decide and document whether Escape may close the required-completion dialog.
- Ensure background content is not keyboard-interactive while modal.
- Test the dialog lifecycle with keyboard-only interaction.

## Areas

- `client/components/ProfileCompletionModal.js`
- `client/app/layout.js`
