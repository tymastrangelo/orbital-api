import {readDataFile} from "../daos/orbitalFileAccess.js";
import {todayUtc, thisHourUtc} from "./freshDates.js";
import {cachedOrFallback} from "./cached.js";
import {loadIss, loadSpaceWeather, loadApod} from "./liveFeeds.js";

// The single-object feeds on the dashboard (ISS, space weather, APOD).
// Each is live (cached a few seconds to an hour) and falls back to the sample file.

async function getIssLocation() {
    return cachedOrFallback("iss", 5 * 1000, loadIss, async () => {
        const iss = await readDataFile("iss.json");
        iss.timestamp = thisHourUtc();
        return iss;
    });
}

async function getSpaceWeather() {
    return cachedOrFallback("spaceweather", 5 * 60 * 1000, loadSpaceWeather, async () => {
        const weather = await readDataFile("spaceweather.json");
        weather.updated = thisHourUtc();
        return weather;
    });
}

async function getApod() {
    return cachedOrFallback("apod", 60 * 60 * 1000, loadApod, async () => {
        const apod = await readDataFile("apod.json");
        apod.date = todayUtc();
        return apod;
    });
}

export {
    getIssLocation,
    getSpaceWeather,
    getApod,
}
