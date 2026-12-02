# Test concurrent duplicate application submissions

**Priority:** P2 - application integrity

## Problem

Application creation checks for an existing record and also handles MongoDB duplicate-key errors, but there is no test proving simultaneous submissions result in only one application.

## Expected outcome

Protect the unique `(job, student)` invariant under concurrent requests.

## Acceptance criteria

- Submit two concurrent application requests for the same student and job in a test.
- Verify exactly one application is stored and the other response is a consistent conflict.
- Confirm resume references and status history are not duplicated.
- Keep the test isolated from external providers and clean up its database records.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/models/Application.js`
- `server/test/`
