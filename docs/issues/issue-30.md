# Validate JSearch endpoint configuration before sending requests

**Priority:** P2 - configuration diagnostics

## Problem

JSearch host and path are read from environment variables at request time. Invalid values can fail while constructing the URL or produce provider errors only after a student tries a search.

## Expected outcome

Detect malformed JSearch configuration early and report which non-secret setting needs correction.

## Acceptance criteria

- Validate host, path, and country format without logging or exposing the API key.
- Fail startup only when the feature is configured as required; otherwise keep optional JSearch disabled with a clear diagnostic.
- Keep the documented RapidAPI host/path override supported.
- Add tests for valid defaults, valid overrides, and malformed values.

## Areas

- `server/src/services/jsearch.service.js`
- `server/server.js`
- `server/.env.example`
- `README.md`
