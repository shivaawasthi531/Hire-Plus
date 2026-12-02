# Keep the JSearch timeout active while reading the response body

**Priority:** P2 - provider reliability

## Problem

The JSearch timeout is cleared as soon as `fetch` resolves with response headers. Reading and parsing the response body happens afterward, so a provider that stalls while streaming its body can exceed the configured timeout.

## Expected outcome

Bound the complete provider operation, including response body consumption and JSON parsing.

## Acceptance criteria

- Keep cancellation active until the response body has been consumed or an error is returned.
- Continue mapping timeouts to the existing public 504 response.
- Avoid leaving timers or abort listeners behind after success or failure.
- Test a fetch response whose body never completes and verify timely timeout behavior.

## Areas

- `server/src/services/jsearch.service.js`
- `server/test/jsearch.service.test.js`
