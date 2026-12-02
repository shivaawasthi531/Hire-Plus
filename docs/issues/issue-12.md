# Add a recruiter close and reopen job action

**Priority:** P2 - job lifecycle

## Problem

Jobs have an `isClosed` field and students are filtered away from closed jobs, but recruiters have no API action or UI control to close or reopen a listing. They must leave a role open until its deadline or delete it when deletion is allowed.

## Expected outcome

Allow the job owner to close or reopen a listing while retaining its applications and history.

## Acceptance criteria

- Add an explicit close/reopen endpoint with validation and ownership checks.
- Define whether administrators can perform the same action.
- Closed jobs are hidden from student discovery and cannot receive new applications.
- Recruiters can see the closed state and change it from their job list.
- Tests cover owner, non-owner, admin policy, and application attempts on closed jobs.

## Areas

- `server/src/routes/job.routes.js`
- `server/src/controllers/job.controller.js`
- `server/src/models/Job.js`
- `server/src/controllers/application.controller.js`
- `client/app/recruiter/jobs/page.js`
