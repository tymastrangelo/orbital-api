// The data in files/ is sample data written in October/November 2026. These helpers move its dates
// forward so the dashboard always looks current (the countdown never sits at 00:00:00).
// ponytail: fake dates for sample data only. Delete this when launches come from Launch Library 2 and asteroids from NASA.

const DAY = 24 * 60 * 60 * 1000;

// The first sample launch. Shifted by whole days, so it is always 0 to 24 hours from now.
const firstLaunch = Date.parse("2026-11-02T18:30:00Z");

// "2026-11-02T18:30:00Z" -> same time of day, moved forward by the days needed for the first launch to be upcoming
function launchDateFromNow(isoString) {
    const days = Math.max(0, Math.ceil((Date.now() - firstLaunch) / DAY));
    return new Date(Date.parse(isoString) + days * DAY).toISOString().replace(".000Z", "Z");
}

// "YYYY-MM-DD" list -> moved so the earliest date is today (UTC). Returns a function to map each date.
function dateOnlyFromToday(allDates) {
    const earliest = Date.parse(allDates.slice().sort()[0] + "T00:00:00Z");
    const today = Date.parse(new Date().toISOString().substring(0, 10) + "T00:00:00Z");
    const days = Math.round((today - earliest) / DAY);
    return function (dateString) {
        return new Date(Date.parse(dateString + "T00:00:00Z") + days * DAY).toISOString().substring(0, 10);
    };
}

function todayUtc() {
    return new Date().toISOString().substring(0, 10);
}

// current time rounded down to the hour, like a feed that updates hourly
function thisHourUtc() {
    const d = new Date();
    d.setUTCMinutes(0, 0, 0);
    return d.toISOString().replace(".000Z", "Z");
}

export {
    launchDateFromNow,
    dateOnlyFromToday,
    todayUtc,
    thisHourUtc,
}
