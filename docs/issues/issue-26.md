# Validate individual JSearch records before normalization

**Priority:** P2 - provider resilience

## Problem

The response normalizer validates that the jobs collection is an array, but assumes every entry is an object. A null or malformed entry causes a property-access exception instead of a controlled provider error.

## Expected outcome

Handle partially malformed provider result arrays without turning an upstream data issue into an unhandled server error.

## Acceptance criteria

- Validate each item before reading provider fields.
- Choose and document whether invalid items are skipped or cause a 502 response.
- Do not return records with unsafe apply URLs or invalid required data.
- Test null, primitive, and incomplete records alongside valid records.

## Areas

- `server/src/services/jsearch.service.js`
- `server/test/jsearch.service.test.js`
