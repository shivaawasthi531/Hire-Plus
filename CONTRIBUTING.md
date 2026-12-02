# Contributing to Hire Plus

Thank you for considering a contribution. Improvements to the placement workflows, API reliability, accessibility, documentation, and tests are welcome.

Before participating, please read the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

1. Check the README and existing issues to understand current behavior and avoid duplicate work.
2. For a substantial feature or behavior change, open an issue or discussion first so the scope can be agreed on.
3. Keep changes focused. Explain any API or data-model changes and update the documentation that depends on them.

## Local setup

Follow the [Getting started](README.md#getting-started) guide. In short, the project needs Node.js 20.9+, npm, and MongoDB. Configure local files from `server/.env.example` and `client/.env.local.example`; never commit real environment files, credentials, resume files, or other private data.

## Making a change

- Use a descriptive branch name, such as `fix/login-cookie` or `docs/api-setup`.
- Follow the existing JavaScript formatting and patterns in the area you change.
- Keep authorization and resource-ownership checks on the backend; frontend route protection alone is not sufficient.
- Add or update focused tests for behavior changes.
- Update the README or related documentation when endpoints, configuration, setup steps, or user-visible behavior changes.
- Avoid unrelated refactors in a bug fix or feature change.

## Checks

Run the relevant checks before opening a pull request.

Backend:

```powershell
cd server
npm test
```

Frontend production build:

```powershell
cd client
npm run build
```

If a check cannot be run, state which one and why in the pull request.

## Pull requests

Please include:

- A short description of the problem and the proposed change.
- Relevant issue links, if any.
- A summary of tests and build checks run.
- Screenshots for visible UI changes, using sample data with no personal information.
- Notes about API compatibility, migrations, or new environment variables.

Keep pull requests focused and respond constructively to review feedback. Do not include generated build output, `node_modules`, local uploads, or secrets.
