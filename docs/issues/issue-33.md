# Allow students to preview their saved profile resume

**Priority:** P2 - profile usability

## Problem

The student profile indicates that a resume is saved, but it does not let the student verify which document is stored. Resume downloads currently use an application-specific endpoint.

## Expected outcome

Provide a secure way for a student to preview or download their own current profile resume.

## Acceptance criteria

- Add an authenticated endpoint that serves only the signed-in student's current resume.
- Reuse safe filename validation and correct PDF response headers.
- Do not expose a filesystem path or allow arbitrary file access.
- Add a profile link with loading and error feedback.
- Test student ownership and rejection of other users' files.

## Areas

- `server/src/routes/auth.routes.js`
- `server/src/controllers/auth.controller.js`
- `server/src/middleware/uploadResume.js`
- `client/app/student/profile/page.js`
