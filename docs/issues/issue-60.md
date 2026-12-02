# Generate stable unique IDs for external job cards

**Priority:** P3 - frontend data quality

## Problem

When a provider listing has no `job_id` and no safe apply URL, its fallback ID is based only on employer and title. Multiple listings can share that value, producing duplicate React keys and unstable card updates.

## Expected outcome

Give each normalized external listing a stable, collision-resistant identifier.

## Acceptance criteria

- Prefer the provider ID and canonical apply URL when available.
- Use a deterministic fallback incorporating enough listing attributes to reduce collisions.
- Do not include private user data in the fallback ID.
- Add tests for duplicate employer/title records and repeat normalization.

## Areas

- `server/src/services/jsearch.service.js`
- `server/test/jsearch.service.test.js`
- `client/components/ExternalJobCard.js`
