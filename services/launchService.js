import {readDataFile} from "../daos/orbitalFileAccess.js";
import {launchDateFromNow} from "./freshDates.js";

// Launches are read only. Later this will pull from Launch Library 2,
// for now it reads the same mock data my frontend has been using.
const launchFile = "launches.json";

async function getAllLaunches() {
    const launchList = await readDataFile(launchFile);
    launchList.forEach(launch => launch.launchDate = launchDateFromNow(launch.launchDate));
    // soonest launch first so the dashboard can just grab the first one
    launchList.sort((a, b) => new Date(a.launchDate) - new Date(b.launchDate));
    return launchList;
}

async function getLaunch(id) {
    const launchList = await readDataFile(launchFile);
    launchList.forEach(launch => launch.launchDate = launchDateFromNow(launch.launchDate));
    return launchList.find(launch => launch.launchId === id);
}

export {
    getAllLaunches,
    getLaunch,
}
