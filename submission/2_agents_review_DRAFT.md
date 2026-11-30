# AGENTS.md Review (DRAFT: rewrite in your own words)

What I would add to the original backend `AGENTS.md`:

1. **How to run and test.** The original listed only `npm start`. Add the exact test command and say whether tests need the server running first.
2. **Error response format.** State that every error is JSON `{ "message": ... }` and which status code means what (400/404/500). Without this an agent will invent its own format.
3. **Validation rules.** List the allowed values (`type`, `badgeStatus`), the date format and field types, so a new endpoint matches them.
4. **Concurrency rule.** Say that any code that writes `files/*.json` must go through the write queue; otherwise an agent will add a second read-modify-write path and bring the lost-update bug back.
5. **Environment/config.** `PORT`, `ALLOWED_ORIGIN`, default port 9311, and that Chronos uses nginx under `/USERNAME/api/`.
6. **Security notes.** No auth, global watchlist, open CORS by default, so agents don't assume a user model exists.
7. **Where the contract lives.** `../orbital/API_PLAN.md` is the source of truth; changing a URL or JSON shape means updating it and the frontend.
8. **Data source plans.** Launches/asteroids/ISS/APOD are mock JSON now and will come from Launch Library 2, NASA NeoWs and an ISS tracker; an agent should keep the service layer as the only place that changes.
9. **More Do/Don't rules.** Don't add dependencies without asking; don't edit `node_modules`; don't commit `files/watchitems.json` test data; keep the controller/service/dao split.
