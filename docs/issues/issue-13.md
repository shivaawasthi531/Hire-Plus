# Show application status history to students

**Priority:** P2 - transparency

## Problem

Applications store `statusHistory`, but the student applications page shows only the current status badge. Students cannot see when their application moved through review stages.

## Expected outcome

Display a readable status timeline for each application using the history already returned by the API.

## Acceptance criteria

- Show each status, change time, and useful ordering in the application detail/list view.
- Handle legacy applications with empty history without breaking the page.
- Keep recruiter/admin identity private unless there is a clear product requirement to show it.
- Test ordering, missing timestamps, and empty histories.

## Areas

- `server/src/models/Application.js`
- `client/app/student/applications/page.js`
- `client/components/StatusBadge.js`
