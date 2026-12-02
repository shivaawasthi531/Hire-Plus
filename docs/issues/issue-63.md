# Scale placement statistics without materializing all selected student IDs

**Priority:** P3 - analytics performance

## Problem

The dashboard first loads every student ID with a selected application into an in-memory array, then reuses that array in counts and a branch aggregation. The array can become costly for large cohorts.

## Expected outcome

Compute placement counts and branch rates with bounded database-side aggregation.

## Acceptance criteria

- Avoid passing an unbounded ID array between aggregation stages.
- Preserve distinct-student placement semantics.
- Keep company counts and branch percentages consistent with the documented definitions.
- Benchmark memory and response time with large synthetic data.
- Add regression tests for duplicate selected applications per student.

## Areas

- `server/src/controllers/admin.controller.js`
- `server/src/models/Application.js`
- `server/src/models/User.js`
