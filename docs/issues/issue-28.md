# Add JSearch tests for timeout and malformed provider responses

**Priority:** P2 - regression prevention

## Problem

The existing JSearch tests cover core request construction, common provider errors, normalization, and concurrent-call coalescing, but do not protect timeout-body handling or malformed individual result records.

## Expected outcome

Lock down the service's failure behavior without calling RapidAPI or consuming quota.

## Acceptance criteria

- Test a stalled response body and the public timeout status/message.
- Test invalid JSON and arrays containing null or primitive entries.
- Test null and empty salary values and one-sided salary ranges.
- Restore all modified environment values after each test.

## Areas

- `server/test/jsearch.service.test.js`
- `server/src/services/jsearch.service.js`
