# Link successful applications to the application list

**Priority:** P3 - student workflow

## Problem

After an application succeeds, the job detail page changes its button text to "Applied" but provides no direct link to view the new application or its status.

## Expected outcome

Give students a clear next step after submitting an application.

## Acceptance criteria

- Show a link to the student's application history after a successful response.
- Avoid submitting the same application again while the success state is visible.
- Preserve the job detail page and show a useful message if the history link is followed.
- Test success and duplicate-application error feedback.

## Areas

- `client/app/student/jobs/[id]/page.js`
- `client/app/student/applications/page.js`
