# Define and test placement dashboard metric semantics

**Priority:** P2 - reporting correctness

## Problem

The dashboard computes a placement percentage from students with at least one selected application, while company totals count selected application records. The difference between placed students and offers is not described in the API or UI.

## Expected outcome

Make every reported total and percentage understandable and testable.

## Acceptance criteria

- Document whether company totals count offers or unique students.
- Label dashboard values to distinguish placed students from selected applications.
- Add tests for multiple selections by one student, missing branch, and zero students.
- Keep API response fields stable or document any intentional renaming.

## Areas

- `server/src/controllers/admin.controller.js`
- `client/app/admin/page.js`
- `README.md`
