# Code Review: orbital-api (backend)

Reviewed: `../orbital-api` (app.js, controllers/, services/, daos/, models/, files/, README, service file, test-requests.http), checked against `orbital/API_PLAN.md`.
Method: read all source, then ran a **copy** of the API in a scratch dir and sent requests to confirm findings (your real `files/watchitems.json` was not touched).

## Summary
Clean, readable, consistent layering (route -> controller -> service -> dao) and all 12 endpoints in the plan exist with matching URLs, methods, status codes and 404 messages. The problems are concentrated in the one writable resource (the watchlist): lost updates under concurrent writes, thin input validation, and non-JSON error responses. No automated tests exist.

Severity: **High** = real bug/data loss, **Medium** = security/robustness, **Low** = quality/nit.

## Findings

### 1. [High] Lost updates: concurrent writes to `watchitems.json` (confirmed)
`watchItemService.js` does read-file -> modify -> write-file with no locking. Two overlapping requests read the same old list and the later write wipes the earlier one; ids can also be duplicated.
**Confirmed:** list had 4 items, 8 simultaneous POSTs were sent, expected 12 items, got 7 (5 writes lost).
**Fix:** serialize writes inside the service (a small promise-queue/mutex around read-modify-write). Also write to a temp file then `rename` so a crash mid-write cannot leave truncated JSON.

### 2. [High] PUT/POST accept values that corrupt the data (confirmed)
`findWatchItemError` only checks `type`, `badgeStatus` and `date`, and only when present.
- `PUT /watchitem/1 {"title":null,"refId":{"x":1}}` returned 200 and saved `title: null` and an object as `refId`.
- `POST` with `"title":123` and `"date":"1"` returned 201; `Date.parse("1")` is valid, so garbage dates pass.
- `updateWatchItem` treats `null` as "send this value" (only `undefined` is skipped).
The frontend would render `null` titles and sort on invalid dates (`new Date(NaN)` breaks the sort order).
**Fix:** validate types (title/detail/badge/note are strings, title non-empty, refId integer or null) and require `date` to match `YYYY-MM-DD`; reject `null` for required fields. Return 400.

### 3. [Medium] Malformed JSON and unknown routes return HTML, not JSON (confirmed)
`POST /watchitem` with body `{bad` returns `400` with a ~1.5 KB **HTML** error page; an unknown route returns an HTML 404. Every other error in the API is `{ "message": ... }`, so the frontend's `response.json()` will throw. Express's default handler also exposes framework detail outside production.
**Fix:** add a final error-handling middleware that returns `{ "message": ... }` with the right status, plus a catch-all 404 route returning JSON.

### 4. [Medium] Wide-open CORS, no auth, one global watchlist
`cors()` allows any origin, and POST/PUT/DELETE have no authentication, so any website a visitor opens can modify or empty the shared watchlist. Acceptable for a class project, but it should be a documented decision.
**Fix:** restrict `origin` to the frontend's URL; note in AGENTS.md/README that there is no auth and the watchlist is global.

### 5. [Medium] Data path depends on the working directory
`daos/orbitalFileAccess.js` uses `"files/"`, resolved against `process.cwd()`. Starting the server from any other folder gives 500s on every endpoint. It works under systemd only because `WorkingDirectory` is set.
**Fix:** build the path from `import.meta.url` (or `path.join(import.meta.dirname, "../files")`).

### 6. [Low] ID parsing is loose
`Number(req.params.id)`: `"1e0"` resolves to item 1 (confirmed); `""`/whitespace become 0. Non-numeric ids return 404 rather than 400.
**Fix:** reject ids that do not match `/^\d+$/` with 400.

### 7. [Low] Repeated try/catch in all 12 handlers
Express 5 forwards rejected async handlers to the error middleware itself, so the identical `try { ... } catch { console.error; 500 }` blocks can be replaced by finding #3's central handler. Cuts ~60 lines and keeps error format consistent.

### 8. [Low] Hardcoded port, no config
`port = 9311` is fixed in `app.js`. **Fix:** `process.env.PORT ?? 9311`.

### 9. [Low] `createWatchItem` takes 8 positional parameters
Easy to swap two strings by mistake. Pass one object instead. Also, `refId` is never checked against the launch/asteroid it points to, and duplicate items for the same `refId` are allowed.

### 10. [Low] No automated tests, no version control
`npm test` is the default stub; the only check is `test-requests.http` (manual). `orbital-api` is not a git repository, so changes cannot be tracked or reviewed.
**Fix:** add Postman/Newman or `node --test` coverage for all 12 endpoints plus the 400/404 cases above; `git init` and push.

## Requirements check (vs API_PLAN.md)
- 12/12 endpoints present with the planned methods/URLs.
- 404 `{ "message": ... }` for unknown ids: yes. 400 for bad POST/PUT: yes, but incomplete (finding #2).
- DELETE returns the bare id: matches the plan.
- Read-only feeds still serve mock JSON; Launch Library / NeoWs / APOD / ISS integrations are not built yet (documented in README).
- Only launches and watch item shapes were spot-checked against the plan; other response shapes were not compared field by field.

## Suggested fix order
#1, #2, #3 (real bugs and consistent errors), then #5, #6, #7, #8; #4, #9 optional.
