# Enforce application status transition rules

**Priority:** P1 - data integrity

## Problem

The status endpoint accepts any value in the status enum regardless of the application's current status. For example, an application marked `rejected` can be changed to `selected`, and the history records the change without validating the workflow.

## Expected outcome

Define and enforce the permitted status transitions, including whether terminal statuses can ever be reopened.

## Acceptance criteria

- The transition policy is documented and applied server-side.
- Invalid transitions return a consistent client error and do not mutate the application or its history.
- Valid transitions append exactly one history entry with the actor and timestamp.
- Tests cover valid, invalid, repeated, and terminal-state transitions.
- The recruiter status control only offers valid next steps.

## Areas

- `server/src/controllers/application.controller.js`
- `server/src/models/Application.js`
- `client/app/recruiter/jobs/[jobId]/applicants/page.js`
