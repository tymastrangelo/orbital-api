# AGENTS.md: ORBITAL API (backend)

## Purpose and scope
Backend REST API for ORBITAL, a space mission-control dashboard. The static frontend lives in a separate project (`../orbital`) and calls this API from the browser.

- Serves launches, asteroids, ISS location, space weather and NASA APOD, live from public APIs with sample-file fallback. All of these are read only.
- Owns the user's watchlist, which has full CRUD.
- Out of scope: the frontend, auth, and a real database. Data is stored in JSON files in `files/`.
- The API contract is defined in `../orbital/API_PLAN.md`. Keep URLs and JSON shapes in sync with it.

## Directory structure
```
orbital-api/
  app.js                  Express setup, middleware, route table, server start (port 9311)
  controllers/            HTTP layer: read req, validate, pick status code, send JSON
    launchController.js
    asteroidController.js
    spaceController.js    iss, spaceweather, apod
    watchItemController.js
  services/               Business logic: sorting, id generation, merge-on-update
    launchService.js
    asteroidService.js
    spaceService.js
    watchItemService.js
    cached.js             cached(key, ttlMs, loader) memory cache + sample-file fallback helper
    liveFeeds.js          one client per upstream API (LL2, NeoWs, APOD, ISS, SWPC)
    freshDates.js         date shifting for the sample-file fallback
  daos/
    orbitalFileAccess.js  readDataFile / writeDataFile for any JSON file in files/
  models/
    watchItem.js          WatchItem class
  files/                  JSON data store (launches, asteroids, iss, spaceweather, apod, watchitems)
  orbital-api.service     systemd user service for running on Chronos
  test-requests.http      WebStorm HTTP client request for every endpoint
```

## Technical architecture
- Stack: Node.js (ES modules, `"type": "module"`), Express 5, `cors`. No database, no test framework yet.
- Layering, same as the Student REST API from class: **app.js (routes) -> controller -> service -> dao -> JSON file**. Each layer only calls the one below it.
- Controllers have no try/catch. Express 5 forwards async errors to the error handler at the bottom of `app.js`, which answers every error in JSON: 400 bad JSON, 404 unknown route, 500 `{ "message": "Something went wrong on the server" }`.
- `app.param("id")` in `app.js` returns 400 for any id that is not a whole number. Controllers then convert it with `Number()` and return 404 `{ "message": "<Thing> not found" }` for unknown ids.
- Watchlist writes go through `writeDataFile` and persist to `files/watchitems.json` (temp file + rename). Create/update/delete run one at a time through a queue in `watchItemService.js`, so concurrent requests cannot overwrite each other. New ids are max existing id + 1.
- Request bodies for POST/PUT are validated in `findWatchItemError` (`watchItemController.js`): non-empty string title, `YYYY-MM-DD` date, string detail/badge/note, integer-or-null refId, allowed type and badgeStatus.
- Live data with fallback. The read-only feeds come from real APIs, each client in `services/liveFeeds.js` (mapped to the `API_PLAN.md` shapes): Launch Library 2 (launches, cached 10 min), NASA NeoWs (asteroids, 1 hour), NASA APOD (1 hour), wheretheiss.at (ISS, 5 s) and NOAA SWPC (space weather, 5 min). `services/cached.js` has `cached(key, ttlMs, loader)` (in-memory TTL cache, serves the last good value if the loader fails, no retry for 30 s after a failure) and `cachedOrFallback`. Every call has an 8 s timeout. If an upstream fails or returns a bad shape the API serves the last good value, else the sample JSON in `files/` (dates shifted by `services/freshDates.js` so it still looks current), logs one `console.warn`, and never answers 500 because of an upstream. The dao stays file-only. launchId is the first 8 hex chars of the LL2 uuid as a number.
- Needs Node 18+ (global `fetch`). Optional env `NASA_API_KEY` (default `DEMO_KEY`, about 30 requests/hour, which the 1 hour cache stays under). Upstream base URLs can be overridden with `LL2_URL`, `NASA_URL`, `ISS_URL`, `SWPC_URL` (used to test the fallback).
- Data files are located relative to the source (`daos/orbitalFileAccess.js`), not the working directory.
- Config via env vars: `PORT` (default 9311) and `ALLOWED_ORIGIN` (CORS origin, default any). There is no authentication and the watchlist is global.
- Runs locally on `http://localhost:9311`. On Chronos it runs behind an nginx proxy at `http://chronos.cs.elon.edu/tmastrangelo/api/...`, kept alive by `orbital-api.service`. nginx forwards that path to port **9011**, so on Chronos the service must run with `PORT=9011` (systemd override `orbital-api.service.d/port.conf`). nginx strips the `/tmastrangelo/api` prefix, so the app's routes stay `/launches`, etc.

## Endpoints
GET `/launches`, `/launch/:id`, `/asteroids`, `/asteroid/:id`, `/iss`, `/spaceweather`, `/apod`, `/watchitems`, `/watchitem/:id`; POST `/watchitem`; PUT `/watchitem/:id`; DELETE `/watchitem/:id`.

## Commands
- Install: `npm install`
- Run: `npm start` (or `node app.js`)
- Test: no npm test script. Use `test-requests.http` (WebStorm) or the Postman collection `postman/orbital-api.postman_collection.json`.

## Do
- Follow the existing controller -> service -> dao layering and naming (`getXListAPI`, `getXAPI`, etc.).
- Keep URLs singular for one item and plural for the list, matching `API_PLAN.md`.
- Validate request bodies in controllers.

## Don't
- Don't put file access in controllers or HTTP concerns in services.
- Don't change URLs or JSON shapes without updating `API_PLAN.md` and the frontend.
- Don't commit `node_modules/`.
