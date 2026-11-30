import {readDataFile} from "../daos/orbitalFileAccess.js";

// The single-object feeds on the dashboard (ISS, space weather, APOD).
// None of these are lists so they each just return one object.

async function getIssLocation() {
    return await readDataFile("iss.json");
}

async function getSpaceWeather() {
    return await readDataFile("spaceweather.json");
}

async function getApod() {
    return await readDataFile("apod.json");
}

export {
    getIssLocation,
    getSpaceWeather,
    getApod,
}
