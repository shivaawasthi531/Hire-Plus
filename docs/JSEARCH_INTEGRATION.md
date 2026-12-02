# JSearch Integration Guide

Hire Plus can retrieve external job recommendations through the JSearch API on
RapidAPI. These listings are external links, not campus jobs: applications are
completed on the original job board and are not saved as portal applications.

## Enable the integration

Configure these variables on the backend only:

| Variable | Default | Notes |
| --- | --- | --- |
| `RAPIDAPI_KEY` | Empty | API key from the subscribed RapidAPI product. Required for recommendations. |
| `RAPIDAPI_HOST` | `jsearch.p.rapidapi.com` | Host only; omit protocol and endpoint path. |
| `RAPIDAPI_SEARCH_PATH` | `/search-v2` | Endpoint path from the RapidAPI request example. |
| `RAPIDAPI_COUNTRY` | `in` | Country code sent with the request. |

Never put `RAPIDAPI_KEY` in a `NEXT_PUBLIC_*` variable, client source, or a
committed environment file. Restart the API after changing its environment.
For the full environment-variable reference, see the
[README](../README.md#backend-configuration).

## Request behavior

The endpoint is `GET /api/jobs/recommendations`. It requires an authenticated
student session and accepts optional `q` and `location` query parameters.

- The search query combines the provided `q` (or the student's saved target role)
  with their branch, followed by the word `jobs`.
- The request's `location` overrides the student's preferred location.
- A student needs a target role or branch; otherwise the endpoint returns HTTP
  400 with a profile-completion message.
- The provider request includes the query, optional location, configured
  country, English language, and one result page.
- Student names, email addresses, resumes, and other profile data are not sent
  to the provider.

The provider key and HTTP request are handled by
[`jsearch.service.js`](../server/src/services/jsearch.service.js).

## Results and caching

The service accepts provider results in either `data: [...]` or
`data: { "jobs": [...] }` form. It maps records into a portal-friendly shape:
`id`, `title`, `company`, `location`, `type`, `publisher`, `description`,
`applyUrl`, `postedAt`, `isRemote`, and `salary`.

Only HTTPS application links are returned. Descriptions are shortened to 1,200
characters. Missing titles, company names, and locations receive display
fallbacks. Other optional fields are generally empty or `null`; see the current
implementation notes below for provider-data edge cases.

Successful identical searches are cached in process memory for 15 minutes.
Concurrent identical requests share one provider request, and the cache retains
at most 100 entries. This cache is not shared across API instances and is lost
when an instance restarts. It is an optimization, not durable storage.

## Errors and troubleshooting

| Result | Meaning and checks |
| --- | --- |
| `503` - not configured | Set `RAPIDAPI_KEY` on the API host and restart the API. |
| `429` | The provider rate limit was reached; check the RapidAPI plan and retry later. |
| `503` - key/subscription | Verify the key and that the RapidAPI account is subscribed to the selected product. |
| `502` - provider rejected request or returned an error | Check the query, host, endpoint path, and provider status. |
| `502` - invalid response | The provider response was not valid JSON or did not contain a supported jobs array. |
| `504` | The provider request timed out; retry later and check provider availability. |

For HTTP 404, compare `RAPIDAPI_HOST` and `RAPIDAPI_SEARCH_PATH` to the exact URL
in the RapidAPI code snippet. For HTTP 401/403, verify the key and subscription.
Do not log or share the key or full authorization headers when diagnosing errors.

## Local verification

Run backend tests from `server/`:

```powershell
npm test
```

The JSearch tests mock provider requests, so they do not require a live API key
or consume RapidAPI quota.

## Current implementation notes

The integration's known edge cases and follow-up work are tracked in these issue
briefs: [missing salary values](issues/issue-24.md),
[timeout while reading the response body](issues/issue-25.md),
[malformed individual records](issues/issue-26.md),
[timeout and malformed-response tests](issues/issue-28.md), and
[sharing cache across API instances](issues/issue-31.md). Check the current
implementation before relying on behavior described in these follow-ups. In
particular, null or empty salary values can currently normalize to zero,
malformed individual records are not isolated from the rest of the response,
and the 12-second timeout currently covers fetching response headers but not
reading the response body.
