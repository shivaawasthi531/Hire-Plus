# Ignore missing JSearch salary values during normalization

**Priority:** P2 - external data quality

## Problem

The salary normalizer converts values with `Number()` before checking them. In JavaScript, `null` and an empty string become zero, so missing salary data can appear as a misleading zero-valued range.

## Expected outcome

Only display salary amounts that the provider actually supplied as valid numeric values.

## Acceptance criteria

- Treat null, empty, whitespace-only, and non-numeric salary fields as absent.
- Preserve valid zero values only when the provider explicitly sends numeric zero.
- Format one-sided ranges without inventing a missing endpoint.
- Add normalization tests for missing, partial, numeric-string, and valid salary values.

## Areas

- `server/src/services/jsearch.service.js`
- `server/test/jsearch.service.test.js`
- `client/components/ExternalJobCard.js`
