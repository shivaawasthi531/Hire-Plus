# Replace or label the landing page's sample featured job

**Priority:** P3 - product clarity

## Problem

The landing page displays a fixed "Product Designer" role at "Northstar Labs" that is not loaded from the approved jobs API. Visitors may mistake sample content for a current opening.

## Expected outcome

Either show a real approved listing or clearly label the card as illustrative content.

## Acceptance criteria

- Prefer a current approved, open job when one is available.
- Show an intentional empty state when no listing is available.
- If the sample remains, label it as a demo and avoid implying an active application deadline.
- Test loading, success, and no-listing behavior.

## Areas

- `client/app/page.js`
- `server/src/controllers/job.controller.js`
