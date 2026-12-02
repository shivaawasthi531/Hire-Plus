# Let students remove a saved resume

**Priority:** P2 - profile control

## Problem

Students can upload or replace a resume, but the profile has no way to remove the saved file. A student who no longer wants a resume stored cannot clear it through the current profile form.

## Expected outcome

Provide a deliberate, authorized resume-removal action with clear application consequences.

## Acceptance criteria

- Add a student-only removal action and confirmation.
- Prevent new applications that require a resume after it is removed.
- Preserve any application resume snapshots that are still required by policy.
- Remove unreferenced files safely and report storage failures.
- Test authorization, referenced files, and repeated removal.

## Areas

- `server/src/routes/auth.routes.js`
- `server/src/controllers/auth.controller.js`
- `server/src/middleware/uploadResume.js`
- `client/app/student/profile/page.js`
