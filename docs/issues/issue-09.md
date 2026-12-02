# Paginate and search the recruiter approval queue

**Priority:** P2 - administration

## Problem

The admin recruiter page requests only the default first page of `/api/admin/users` and provides no paging or search controls. The API accepts pagination and search parameters but returns no pagination metadata, so pending recruiters beyond the first page are difficult to find.

## Expected outcome

Allow administrators to find and review all recruiter accounts efficiently.

## Acceptance criteria

- The API returns users plus validated pagination metadata.
- The page supports next/previous navigation and a search field.
- Approval and block state updates remain accurate after changing pages or searches.
- Tests cover page boundaries, search filtering, and recruiter-only results.

## Areas

- `server/src/controllers/admin.controller.js`
- `server/src/routes/admin.routes.js`
- `client/app/admin/recruiters/page.js`
