# Let students save jobs for later

**Priority:** P3 - student workflow

## Problem

Students can search and apply to eligible jobs, but there is no way to bookmark a listing and return to it later without searching again.

## Expected outcome

Add a private saved-jobs list for campus listings.

## Acceptance criteria

- Persist saved job references per student with appropriate indexes.
- Prevent duplicate saves and allow removal from the saved list.
- Re-check approval, closure, deadline, and eligibility when displaying or applying.
- Add save/unsave controls and a saved-jobs page.
- Test student ownership and behavior for deleted or expired jobs.

## Areas

- `server/src/models/`
- `server/src/routes/job.routes.js`
- `server/src/controllers/job.controller.js`
- `client/app/student/jobs/page.js`
- `client/components/JobCard.js`
