# Code Review Questions (prompts to understand each finding)

Each prompt was asked about a finding in `4_initial_code_review.md`, with the answer based on running the code.

**Q1. Finding 1: "Why can two POSTs at the same time lose data if each one writes the file? Show me, don't just claim it."**
Each handler reads `watchitems.json`, changes the list in memory, and writes the whole file. Two requests overlapping both read the same old list, so the second write erases the first. I sent 8 simultaneous POSTs to a list of 4: expected 12 items, got 7. Fix: queue the writes one at a time, and save to a temp file then rename so a crash can't leave a half-written file. Should you change it? Yes: it silently loses user data.

**Q2. Finding 2: "Is it really a problem that PUT accepts null? The frontend only sends good data."**
The API can't trust the frontend: anyone can call it. `PUT {"title":null}` returned 200 and saved `null`; the watchlist page would then render "null" and the date sort would break on a bad date. Validation belongs in the controller, where the 400 is decided. Yes, change it.

**Q3. Finding 3: "What breaks in the frontend when an error comes back as HTML?"**
Every other error is `{ "message": ... }`, so frontend code that calls `response.json()` throws on the HTML page and the user sees nothing useful. Fix: a catch-all 404 and an error-handling middleware that always sends JSON. Yes, change it.

**Q4. Finding 4: "Do I need authentication for a class project?"**
Not for the assignment, but it is a real risk: open CORS plus no login lets any website delete the shared watchlist. A cheap middle step is an `ALLOWED_ORIGIN` setting, which limits browsers to your frontend's origin (it does not stop curl). Real auth is a bigger change and out of scope. Reasonable to do only the setting and document the rest.

**Q5. Finding 5: "My service file sets WorkingDirectory, so is the relative path a real bug?"**
It works on Chronos because systemd sets the folder, but `node orbital-api/app.js` from anywhere else returns 500 on every endpoint. Building the path from the source file's location removes that trap in three lines. Low risk, worth doing.

**Q6. Finding 6: "Why does `/watchitem/1e0` return item 1?"**
`Number("1e0")` is 1, and `Number("")` is 0. A regex check (whole numbers only) returning 400 is clearer than a 404 for junk ids. Worth doing; one `app.param` covers every route.

**Q7. Finding 7: "Can I really delete all the try/catch blocks?"**
Yes, in Express 5: a rejected promise from an async handler is passed to the error middleware automatically (this would NOT work in Express 4). Safe once finding 3's error handler exists.

**Q8. Finding 9: "Should createWatchItem take an object instead of 8 parameters?"**
It is a style improvement with no behaviour change, and the call sites are few. Optional; skipped to keep the diff focused on bugs.

**Q9. "Which findings would you fix first, and which would you skip?"**
First 1, 2, 3 (real bugs/consistency), then 5, 6, 7, 8 (cheap). Partly do 4 (setting only). Skip 9 and full auth for now.
