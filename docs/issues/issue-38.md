# Add reject and revision-request actions to job moderation

**Priority:** P2 - moderation workflow

## Problem

The job moderation UI supports approval only. Administrators cannot reject a listing or return it for edits, leaving unsuitable submissions in a pending state.

## Expected outcome

Let administrators approve, reject, or request changes to submitted jobs with an explanation visible to the recruiter.

## Acceptance criteria

- Define explicit moderation states and valid transitions.
- Require a bounded reason for rejection or requested changes.
- Keep unapproved jobs hidden from students.
- Show the decision and reason in the recruiter job list.
- Test role checks, visibility, and re-submission behavior.

## Areas

- `server/src/models/Job.js`
- `server/src/routes/job.routes.js`
- `server/src/controllers/job.controller.js`
- `client/app/admin/jobs/page.js`
- `client/app/recruiter/jobs/page.js`
