# Production Deployment Guide

This guide covers the production concerns specific to Hire Plus. Hosting-provider
steps vary; use the provider's secret manager, private networking, and persistent
storage rather than committing deployment credentials or files to this repository.

## Architecture and prerequisites

- **Client:** Next.js application in `client/`.
- **API:** Express application in `server/`; it connects to MongoDB before it
  starts listening.
- **Database:** MongoDB, reachable from the API host.
- **Optional integration:** JSearch through RapidAPI. The portal can run without
  this integration, but recommendations will return a configuration error.

Use Node.js 20.9 or newer. For the complete configuration variable descriptions,
see the [README backend configuration](../README.md#backend-configuration).

## Configure production environments

Set environment variables in the hosting platform's secret/configuration
settings. Do not copy development `.env` files into a public image or repository.

### API

At minimum, configure:

- `NODE_ENV=production`
- `PORT` to the port assigned by the hosting platform, if required
- `MONGODB_URI` with a production database connection string
- `CLIENT_URL` with the exact deployed frontend origin or comma-separated origins
- Separate, randomly generated `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` for first-time setup

If enabling external recommendations, set `RAPIDAPI_KEY` and verify
`RAPIDAPI_HOST` and `RAPIDAPI_SEARCH_PATH` against the subscribed RapidAPI product.
Keep the key on the API only. See the [JSearch integration guide](JSEARCH_INTEGRATION.md).

### Client

Set `NEXT_PUBLIC_API_URL` to the public API origin ending in `/api` before building
the client, for example `https://api.example.com/api`. This value is used by the
browser and is not a place for secrets.

## Cookies, CORS, and HTTPS

The client sends requests with credentials. Configure `CLIENT_URL` to exactly
match each frontend origin, including its scheme and any non-default port; do
not add a trailing slash. Avoid wildcard origins.

In production, the API sets authentication cookies as `Secure` and
`SameSite=None`. Serve both client and API over HTTPS so browsers can send them.
Set `COOKIE_DOMAIN` only when the deployment needs a shared parent domain; leave
it unset when the default host-only cookie is appropriate. Confirm the hosting
proxy forwards HTTPS information correctly and test login, refresh, and logout
in the deployed browser.

## Persistent resume storage

Resumes are written to `server/uploads/` on the API host and are retrieved
through authenticated API routes. The directory must be private and writable by
the API process. A container's temporary filesystem is not durable: configure a
private persistent volume for this directory, or implement a private object
storage adapter before deploying on ephemeral or horizontally scaled instances.

Back up resume storage separately from MongoDB. Database backups alone do not
preserve the uploaded files referenced by user profiles and applications. Never
expose the upload directory as a public static directory.

## Build and start

Install dependencies from each application's directory using the committed lock
files, then build the client with its production API URL configured:

```powershell
cd server
npm ci
npm run seed:admin
npm start
```

Run the seed command once for the production database, after setting the admin
environment variables. It refuses to overwrite an account with the configured
email. Do not run it on every application restart.

Build and start the client in a separate deployment process:

```powershell
cd client
npm ci
npm run build
npm start
```

Configure the hosting platform to route browser traffic to the client and API
traffic to the Express service. Use platform-managed secrets and a MongoDB
account restricted to the application's database.

## Release verification

After deployment:

1. Request `GET /api/health` and confirm the API responds.
2. Sign in, refresh the session, and sign out using the deployed browser.
3. Verify that a student can update a profile and upload a PDF resume.
4. Verify that an authorized user can retrieve a resume through the API, and
   that an unrelated user cannot.
5. If enabled, test JSearch recommendations without exposing the API key.
6. Confirm logs do not contain credentials, tokens, or resume contents.

`/api/health` is a simple process health endpoint; it does not continuously test
MongoDB readiness. The API does wait for MongoDB during startup, but use separate
database monitoring for ongoing availability.

Before a release, confirm MongoDB backups are enabled and practice restoring a
backup into a separate, non-production database. Verify resume-file backups
independently.
