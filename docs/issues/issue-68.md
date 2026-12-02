# Reset the resume file input after a successful profile save

**Priority:** P3 - profile usability

## Problem

After a profile save, the page clears its `resume` state but does not clear the browser file input value. Selecting the same file again may not trigger a change event, leaving the UI and form state out of sync.

## Expected outcome

Reset the native file input when the upload succeeds and keep it unchanged after a failed upload.

## Acceptance criteria

- Clear the input value only after a successful upload.
- Keep the selected file available for retry after a failed request.
- Continue displaying the saved-resume state from the refreshed user profile.
- Add a focused UI test for same-file re-selection after success and failure.

## Areas

- `client/app/student/profile/page.js`
- `client/components/ProfileCompletionModal.js`
