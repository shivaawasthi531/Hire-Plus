# Improve indexed search for campus job listings

**Priority:** P3 - database performance

## Problem

Job search uses case-insensitive regular expressions across title, company, description, and location. These substring searches can become expensive as the listing collection grows, even though list results are paginated.

## Expected outcome

Choose a MongoDB search strategy that preserves useful keyword behavior and scales with the job collection.

## Acceptance criteria

- Benchmark representative search queries against realistic job volumes.
- Add appropriate text/search indexes or adopt a documented search service.
- Preserve role eligibility, approval, deadline, and location/type filters.
- Avoid accepting raw regular expressions from clients.
- Document index creation and test the search contract.

## Areas

- `server/src/controllers/job.controller.js`
- `server/src/models/Job.js`
- `server/src/routes/job.routes.js`
