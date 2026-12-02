# Allow administrators to reject recruiter applications with a reason

**Priority:** P2 - moderation workflow

## Problem

Administrators can approve recruiter accounts, but there is no explicit rejection action or way to tell an applicant why the account was not approved.

## Expected outcome

Provide a clear recruiter-review decision workflow that distinguishes pending, approved, and rejected accounts.

## Acceptance criteria

- Add a validated rejection action restricted to administrators.
- Store the decision and a bounded, non-sensitive explanation.
- Define whether recruiters can correct details and request another review.
- Show the decision and next steps to the recruiter without exposing internal notes.
- Test role checks and each supported state transition.

## Areas

- `server/src/routes/admin.routes.js`
- `server/src/controllers/admin.controller.js`
- `server/src/models/User.js`
- `client/app/admin/recruiters/page.js`
- `client/app/register/page.js`
