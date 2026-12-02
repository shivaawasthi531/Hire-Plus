# Add retry actions to recoverable page-load errors

**Priority:** P3 - usability

## Problem

Several list pages display an error after their initial request fails but provide no retry action. Users must refresh the whole browser page or repeat another interaction to try again.

## Expected outcome

Offer a local retry for recoverable data-loading failures.

## Acceptance criteria

- Add retry controls to student applications, recruiter jobs/applicants, and admin lists.
- Preserve current filters and page position during retry.
- Disable retry while a request is in flight and announce progress.
- Do not retry authorization failures indefinitely.
- Test network error, retry success, and persistent failure states.

## Areas

- `client/components/Feedback.js`
- `client/app/student/applications/page.js`
- `client/app/recruiter/jobs/page.js`
- `client/app/admin/recruiters/page.js`
- `client/app/admin/jobs/page.js`
