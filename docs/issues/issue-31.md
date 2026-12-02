# Share JSearch cache entries across server instances

**Priority:** P3 - quota efficiency

## Problem

The JSearch cache and in-flight request map are process-local. With multiple API instances, identical searches can still make duplicate provider requests and each instance maintains a separate cache.

## Expected outcome

Define a multi-instance caching strategy that reduces duplicate provider calls without exposing credentials or serving stale results indefinitely.

## Acceptance criteria

- Document cache key, expiration, and invalidation behavior.
- Use a shared cache only when configured; preserve a simple local-development mode.
- Prevent cache values from including provider secrets or user-specific private data.
- Test expiration, concurrent requests across the chosen adapter, and cache outages.

## Areas

- `server/src/services/jsearch.service.js`
- `server/src/config/`
- `server/.env.example`
