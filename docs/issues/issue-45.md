# Gracefully shut down the API and MongoDB connection

**Priority:** P2 - deployment reliability

## Problem

The server starts an HTTP listener but does not retain its handle or register shutdown handlers. A deployment stop can terminate in-flight requests without closing the listener or MongoDB connection cleanly.

## Expected outcome

Handle termination signals with a bounded graceful-shutdown sequence.

## Acceptance criteria

- Retain the HTTP server handle and stop accepting new requests on SIGTERM/SIGINT.
- Allow active requests to finish within a documented timeout.
- Close the Mongoose connection before exiting.
- Force exit only after the timeout and log the shutdown outcome.
- Test the shutdown sequence without opening a production database.

## Areas

- `server/server.js`
- `server/src/config/db.js`
