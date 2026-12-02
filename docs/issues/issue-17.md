# Add focused profile and resume-upload tests

**Priority:** P1 - regression prevention

## Problem

The test suite currently exercises JSearch service behavior but does not cover profile updates or resume uploads. The upload route combines role checks, validation, disk writes, and cleanup, making regressions costly.

## Expected outcome

Create focused automated coverage for profile and resume behavior.

## Acceptance criteria

- Test valid PDF upload and profile update for a student.
- Test rejection for recruiter and admin accounts before a file is persisted.
- Test invalid MIME type, extension, PDF signature, size limit, and cleanup after validation failure.
- Tests use temporary storage and leave no files or database records behind.

## Areas

- `server/test/`
- `server/src/routes/auth.routes.js`
- `server/src/middleware/uploadResume.js`
- `server/src/controllers/auth.controller.js`
