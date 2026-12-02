import {readDataFile} from "../daos/orbitalFileAccess.js";
import {dateOnlyFromToday} from "./freshDates.js";
import {cachedOrFallback} from "./cached.js";
import {loadAsteroids} from "./liveFeeds.js";

// Asteroids are read only. Live from NASA NeoWs (cached 1 hour); falls back to the sample file.
const asteroidFile = "asteroids.json";

// sample dates are old, move them so the closest approach is today
async function sampleAsteroids() {
    const asteroidList = await readDataFile(asteroidFile);
    const fresh = dateOnlyFromToday(asteroidList.map(rock => rock.approachDate));
    asteroidList.forEach(rock => rock.approachDate = fresh(rock.approachDate));
    return asteroidList;
}

async function getAllAsteroids() {
    const asteroidList = await cachedOrFallback("asteroids", 60 * 60 * 1000, loadAsteroids, sampleAsteroids);
    // closest approach date first
    asteroidList.sort((a, b) => new Date(a.approachDate) - new Date(b.approachDate));
    return asteroidList;
}

async function getAsteroid(id) {
    const asteroidList = await getAllAsteroids();
    return asteroidList.find(asteroid => asteroid.asteroidId === id);
}

export {
    getAllAsteroids,
    getAsteroid,
}
