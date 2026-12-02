# Notify students when application status changes

**Priority:** P2 - student experience

## Problem

Recruiters can change an application's status, but the project has no notification flow. Students must revisit the portal to learn about interviews, rejections, or selections.

## Expected outcome

Provide an in-app notification when an application status changes.

## Acceptance criteria

- Persist a notification for the affected student after a successful status transition.
- Do not notify on rejected or repeated transitions.
- Add an authenticated endpoint for listing and marking notifications read.
- Add an accessible unread indicator and notification view in the student UI.
- Tests verify recipient privacy and notification creation/read behavior.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/routes/application.routes.js`
- `server/src/models/`
- `client/app/student/`
- `client/components/Navbar.js`
