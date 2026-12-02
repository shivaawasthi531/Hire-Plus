# Add frontend tests for critical placement workflows

**Priority:** P2 - regression prevention

## Problem

The client has no test script or frontend test files. Authentication, job application, recruiter review, and admin moderation screens can regress without automated feedback.

## Expected outcome

Add a lightweight frontend test setup focused on user-visible behavior rather than implementation details.

## Acceptance criteria

- Test login/register validation and API failure feedback.
- Test student job filtering, eligibility feedback, and application-history states.
- Test recruiter applicant status updates and admin approval feedback.
- Mock network requests; tests do not require MongoDB or RapidAPI.
- Add a documented command and include it in continuous integration.

## Areas

- `client/package.json`
- `client/app/`
- `client/components/`
- `.github/workflows/`
