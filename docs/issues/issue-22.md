# Require eligibility-critical profile data before applying

**Priority:** P1 - eligibility correctness

## Problem

Registration allows students to omit CGPA, branch, and backlog values. Eligibility checks treat missing numbers as zero and permit any branch when the job has no branch restriction, so incomplete records can qualify through API calls even though the UI asks students to complete their profile.

## Expected outcome

Make the server's application decision consistent with the required student profile data.

## Acceptance criteria

- Define which academic fields are required for an application.
- Reject incomplete profiles with a clear response before creating an application.
- Keep job-discovery eligibility and application eligibility consistent.
- Test missing and valid profile fields against unrestricted and restricted jobs.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/controllers/job.controller.js`
- `server/src/controllers/auth.controller.js`
- `client/components/ProfileCompletionModal.js`
