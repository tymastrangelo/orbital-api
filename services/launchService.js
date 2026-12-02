import {readDataFile} from "../daos/orbitalFileAccess.js";
import {launchDateFromNow} from "./freshDates.js";
import {cachedOrFallback} from "./cached.js";
import {loadLaunches} from "./liveFeeds.js";

// Launches are read only. Live from Launch Library 2 (cached 10 min); if that is down,
// the last good copy is served, and with none the sample file in files/ is used.
const launchFile = "launches.json";

async function sampleLaunches() {
    const launchList = await readDataFile(launchFile);
    launchList.forEach(launch => launch.launchDate = launchDateFromNow(launch.launchDate));
    return launchList;
}

async function getAllLaunches() {
    const launchList = await cachedOrFallback("launches", 10 * 60 * 1000, loadLaunches, sampleLaunches);
    // soonest launch first so the dashboard can just grab the first one, and drop any that left the pad since caching
    return launchList
        .filter(launch => Date.parse(launch.launchDate) > Date.now())
        .sort((a, b) => new Date(a.launchDate) - new Date(b.launchDate));
}

async function getLaunch(id) {
    const launchList = await getAllLaunches();
    return launchList.find(launch => launch.launchId === id);
}

export {
    getAllLaunches,
    getLaunch,
}
