# Add an administrator view for student accounts

**Priority:** P2 - account administration

## Problem

The admin UI provides recruiter and job pages, but no dedicated student-account view. The backend user-list endpoint can filter students, yet administrators cannot search or review student accounts through the portal.

## Expected outcome

Provide administrators a controlled interface for finding and managing student accounts.

## Acceptance criteria

- Add a student list with bounded search and pagination.
- Show only fields needed for administration; never expose password or token material.
- Support the existing block/unblock behavior with confirmation and clear feedback.
- Keep student records and application ownership unchanged when blocked.
- Test admin-only access and search/filter behavior.

## Areas

- `server/src/routes/admin.routes.js`
- `server/src/controllers/admin.controller.js`
- `client/app/admin/`
- `client/components/Navbar.js`
