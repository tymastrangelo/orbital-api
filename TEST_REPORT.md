# ORBITAL API: Automated Test Report

- **Collection:** `postman/orbital-api.postman_collection.json` (ORBITAL API)
- **Runner:** newman (Postman CLI runner), run against the API on `http://localhost:9311`
- **Date:** 2026-11-30
- **Note:** run against a throwaway copy of the code so `files/watchitems.json` was not changed. This is a local run, not Chronos.

## Result: PASS

| | Executed | Failed |
|---|---|---|
| Requests | 34 | 0 |
| Test scripts | 34 | 0 |
| Assertions | 104 | 0 |

Total run time 362 ms, average response 1 ms.

## Coverage

| Folder | Requests | What is checked |
|---|---|---|
| Launches | 4 | list (fields, soonest-first sort), one launch, 404 not found, 400 bad id |
| Asteroids | 4 | list (fields), one asteroid, 404 not found, 400 bad id |
| Dashboard feeds | 3 | `/iss`, `/spaceweather`, `/apod` return a non-empty JSON object |
| Watchlist CRUD | 8 | list, create (201 + id), create with defaults, read one, partial update (other fields kept), delete (returns id), read after delete (404), clean up |
| Watchlist errors | 13 | 404 on GET/PUT/DELETE, 400 for: missing fields, bad type, bad badgeStatus, bad date, non-string title, bad refId, null title, non-string note, bad id, malformed JSON |
| Other | 2 | health check `/`, unknown route returns JSON 404 |

All 12 endpoints from `API_PLAN.md` are covered. Every response is also checked for a JSON content type.

## Bugs these tests guard against (from the code review)
- Saving `null` or wrong-typed values on PUT/POST
- HTML error pages for bad JSON and unknown routes
- `1e0` and other odd ids being accepted

## Not covered
- Chronos: the run has not yet been repeated against the deployed API (set the collection variable `baseUrl` to the Chronos URL).
- Concurrent writes (checked separately by hand with 20 simultaneous POSTs, none lost).
