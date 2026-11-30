# AGENTS.md: ORBITAL API (backend)

## Purpose and scope
Backend REST API for ORBITAL, a space mission-control dashboard. The static frontend lives in a separate project (`../orbital`) and calls this API from the browser.

- Serves launches, asteroids, ISS location, space weather and NASA APOD. All of these are read only.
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
- Controllers convert `req.params.id` with `Number()`, return 404 `{ "message": "<Thing> not found" }` for unknown ids, 400 for bad bodies, 500 `{ "message": ... }` on exceptions.
- Watchlist writes go through `writeDataFile` and persist to `files/watchitems.json`. New ids are max existing id + 1.
- Runs locally on `http://localhost:9311`. On Chronos it runs behind an nginx proxy at `http://chronos.cs.elon.edu/USERNAME/api/...`, kept alive by `orbital-api.service`.

## Endpoints
GET `/launches`, `/launch/:id`, `/asteroids`, `/asteroid/:id`, `/iss`, `/spaceweather`, `/apod`, `/watchitems`, `/watchitem/:id`; POST `/watchitem`; PUT `/watchitem/:id`; DELETE `/watchitem/:id`.

## Commands
- Install: `npm install`
- Run: `npm start` (or `node app.js`)
- Test: no automated tests yet. Use `test-requests.http`.

## Do
- Follow the existing controller -> service -> dao layering and naming (`getXListAPI`, `getXAPI`, etc.).
- Keep URLs singular for one item and plural for the list, matching `API_PLAN.md`.
- Validate request bodies in controllers.

## Don't
- Don't put file access in controllers or HTTP concerns in services.
- Don't change URLs or JSON shapes without updating `API_PLAN.md` and the frontend.
- Don't commit `node_modules/`.
