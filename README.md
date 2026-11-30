# ORBITAL API

Backend for my ORBITAL mission control dashboard. Built with Node and Express, set up the same way as the Student REST API from class (models, services, controllers, daos).

## Running it

```
npm install
node app.js
```

Runs on `http://localhost:9311`.

## Endpoints

The URLs match the API plan in my frontend project (`orbital/API_PLAN.md`): plural URL = whole list, singular URL + id = one item.

| Method | URL | What it does |
|---|---|---|
| GET | /launches | all launches, soonest first |
| GET | /launch/:id | one launch |
| GET | /asteroids | all asteroids |
| GET | /asteroid/:id | one asteroid |
| GET | /iss | ISS location |
| GET | /spaceweather | Kp index, flare, storm level |
| GET | /apod | NASA picture of the day |
| GET | /watchitems | my watchlist |
| GET | /watchitem/:id | one watch item |
| POST | /watchitem | add a watch item (server makes the id) |
| PUT | /watchitem/:id | change a watch item (only the fields you send) |
| DELETE | /watchitem/:id | remove a watch item, returns the id |

Unknown ids return a 404 like `{ "message": "Watch item not found" }`. Bad POST/PUT bodies return a 400.

## Data

Everything is stored in JSON files in `files/`. Launches, asteroids, ISS, space weather and APOD are read only and use the same mock data as my frontend for now (later they'll come from Launch Library 2, NASA and an ISS tracker). The watchlist gets written back to `files/watchitems.json` so changes stick after a restart.

`test-requests.http` has a request for every endpoint to test in WebStorm.
