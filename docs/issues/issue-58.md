# Add interview scheduling details to application review

**Priority:** P3 - recruiter workflow

## Problem

Recruiters can mark an application as `interview`, but there is no place to record interview time, format, or instructions for the student.

## Expected outcome

Provide a minimal interview-scheduling workflow tied to the application.

## Acceptance criteria

- Store validated interview date/time, format, and recruiter-provided instructions.
- Restrict changes to the owning recruiter and administrators according to policy.
- Show details only to the applicant and authorized reviewers.
- Handle time zones explicitly and allow schedule changes or cancellation.
- Test authorization, validation, and student visibility.

## Areas

- `server/src/models/Application.js`
- `server/src/routes/application.routes.js`
- `server/src/controllers/application.controller.js`
- `client/app/recruiter/jobs/[jobId]/applicants/page.js`
- `client/app/student/applications/page.js`
