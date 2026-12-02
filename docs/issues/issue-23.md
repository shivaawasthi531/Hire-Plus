# Normalize branch values before eligibility matching

**Priority:** P2 - data consistency

## Problem

Student branches and recruiter-provided eligible branches are free-text values. Eligibility checks use exact string equality, so capitalization or spelling variations can hide jobs or reject otherwise eligible students.

## Expected outcome

Use a consistent branch representation when storing profiles, creating jobs, and evaluating eligibility.

## Acceptance criteria

- Choose a canonical branch list or a documented normalization strategy.
- Apply the same normalization to existing profile and job values.
- Preserve a safe migration path for current records.
- Test case, whitespace, and supported alias behavior in both list and apply endpoints.

## Areas

- `server/src/models/User.js`
- `server/src/models/Job.js`
- `server/src/controllers/job.controller.js`
- `server/src/controllers/application.controller.js`
- `client/app/student/profile/page.js`
- `client/components/JobForm.js`
