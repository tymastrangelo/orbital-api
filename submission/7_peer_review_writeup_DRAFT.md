# Peer Review Writeup (DRAFT: edit into your own words; these are the decisions made so far)

## Recommendations I took
| # | Finding | Commit |
|---|---|---|
| 1 | Lost watchlist writes: queue writes, atomic save | fix lost watchlist writes |
| 2 | Validate watch item fields on POST/PUT | validate watch item fields |
| 3 | Return JSON for all errors, drop repeated try/catch (also covers finding 7) | return JSON for all errors |
| 5 | Read data files relative to the app | read data files relative to app... |
| 6 | 400 for ids that aren't whole numbers | same commit as 5 |
| 8 | PORT environment variable | same commit as 5 |
| 4 (partly) | Optional ALLOWED_ORIGIN setting for CORS | same commit as 5 |

## Recommendations I did not take
- **Finding 4 (authentication):** no login system. The frontend has no way to send credentials yet and the project has no user model. I documented the risk in AGENTS.md instead.
- **Finding 9 (object parameter for createWatchItem, checking refId against real launches):** style/nice-to-have, no bug fixed, not worth the risk of churn.
- **Finding 10 (tests, version control):** done separately in the Postman step and by creating the GitHub repo, not as a code-review fix.

## Why
(Write your own reasoning here: which fixes mattered most to you and what the review taught you.)
