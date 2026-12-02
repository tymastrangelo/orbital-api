import {readDataFile} from "../daos/orbitalFileAccess.js";
import {todayUtc, thisHourUtc} from "./freshDates.js";

// The single-object feeds on the dashboard (ISS, space weather, APOD).
// None of these are lists so they each just return one object.

async function getIssLocation() {
    const iss = await readDataFile("iss.json");
    iss.timestamp = thisHourUtc();
    return iss;
}

async function getSpaceWeather() {
    const weather = await readDataFile("spaceweather.json");
    weather.updated = thisHourUtc();
    return weather;
}

async function getApod() {
    const apod = await readDataFile("apod.json");
    apod.date = todayUtc();
    return apod;
}

export {
    getIssLocation,
    getSpaceWeather,
    getApod,
}
