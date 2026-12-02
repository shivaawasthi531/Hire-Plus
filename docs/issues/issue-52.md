# Announce loading states to assistive technology

**Priority:** P2 - accessibility

## Problem

The shared `LoadingState` component renders plain text without a live-region role, so screen readers may not announce that a page is still loading after navigation or a search.

## Expected outcome

Expose meaningful loading and progress updates without causing repetitive announcements.

## Acceptance criteria

- Add an appropriate status/live-region semantic to shared loading feedback.
- Keep the label specific to the current operation.
- Avoid announcing every transient render or duplicate update.
- Verify loading, completion, and error states with keyboard and screen-reader testing.

## Areas

- `client/components/Feedback.js`
- `client/app/student/`
- `client/app/recruiter/`
- `client/app/admin/`
