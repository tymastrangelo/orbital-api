# ORBITAL API: Automated Test Report

- **Collection:** `postman/orbital-api.postman_collection.json` (ORBITAL API)
- **Runner:** newman (Postman CLI runner)
- **Date:** 2026-11-30
- **Runs:** (1) locally on `http://localhost:9311` against a throwaway copy of the code, (2) on **Chronos** at `http://chronos.cs.elon.edu/tmastrangelo/api`

## Result: PASS on both (identical numbers)

| | Executed | Failed |
|---|---|---|
| Requests | 34 | 0 |
| Test scripts | 34 | 0 |
| Assertions | 104 | 0 |

| Run | Duration | Avg response |
|---|---|---|
| Local | 362 ms | 1 ms |
| Chronos (through nginx) | 997 ms | 7 ms |

### Chronos deployment notes
- The first Chronos runs returned 502 for every request. Cause: the nginx rule for `/tmastrangelo/api` proxies to port **9011**, but the API was listening on 9311. Not an API bug.
- Fix: a systemd override (`~/.config/systemd/user/orbital-api.service.d/port.conf`, `Environment=PORT=9011`) so the service listens on 9011. After the restart `/nope` returned the JSON 404 through nginx and all 34 requests passed.
- The Chronos copy was also an old deploy (Nov 8); it was replaced with a fresh clone of this repo.

## Update: live feeds (2026-12-02)
The read-only endpoints now use real upstream APIs with the sample files as fallback. The Postman collection no longer hard-codes ids 101 / 3542519: the list requests store the first id in collection variables (`launchId`, `asteroidId`) and the by-id requests use them. Re-run against a scratch copy: 34 requests, 104 assertions, 0 failures both with live data and with every upstream forced to fail (fallback to sample files).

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
- Concurrent writes (checked separately by hand with 20 simultaneous POSTs, none lost).
