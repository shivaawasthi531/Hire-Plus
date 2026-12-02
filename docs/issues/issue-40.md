# Export placement statistics for administrators

**Priority:** P3 - reporting

## Problem

Administrators can view placement totals and branch/company aggregates in the dashboard, but cannot export a report for offline review or institutional reporting.

## Expected outcome

Allow authorized administrators to download a bounded CSV report using the same definitions as the dashboard.

## Acceptance criteria

- Define included fields and placement-rate formulas.
- Restrict export to administrators and avoid including passwords, tokens, or resumes.
- Escape CSV cells to prevent spreadsheet formula injection.
- Stream or paginate large exports rather than loading unbounded records into memory.
- Test headers, escaping, role checks, and empty datasets.

## Areas

- `server/src/controllers/admin.controller.js`
- `server/src/routes/admin.routes.js`
- `client/app/admin/dashboard/page.js`
