# Index recruiter applicant queries by job and creation time

**Priority:** P3 - database performance

## Problem

The recruiter applicant query filters by `job` and sorts by `createdAt`, but the Application model does not define a compound index for that access pattern.

## Expected outcome

Keep paginated applicant retrieval efficient as applications accumulate.

## Acceptance criteria

- Add and verify a compound index matching the job filter and descending creation-time sort.
- Check the query plan against realistic application counts.
- Document index deployment considerations for existing databases.
- Confirm student-application indexes remain effective and no redundant index is introduced.

## Areas

- `server/src/models/Application.js`
- `server/src/controllers/application.controller.js`
