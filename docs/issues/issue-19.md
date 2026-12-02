# Add continuous integration for server and client

**Priority:** P2 - delivery confidence

## Problem

No GitHub Actions workflow is present, so pull requests do not automatically run the existing server tests or verify that the Next.js client builds.

## Expected outcome

Run the project's supported checks on pull requests and pushes to the primary branch.

## Acceptance criteria

- Add a workflow that installs dependencies reproducibly for `server` and `client`.
- Run `npm test` in the server directory.
- Run `npm run build` in the client directory.
- Fail the workflow when either command fails and avoid requiring production secrets.
- Document any required non-secret test environment settings.

## Areas

- `.github/workflows/`
- `server/package.json`
- `client/package.json`
