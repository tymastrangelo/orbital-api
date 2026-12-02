import {readDataFile} from "../daos/orbitalFileAccess.js";
import {dateOnlyFromToday} from "./freshDates.js";

// Asteroids are read only. Later this will pull from NASA NeoWs.
const asteroidFile = "asteroids.json";

// sample dates are old, move them so the closest approach is today
async function readFreshAsteroids() {
    const asteroidList = await readDataFile(asteroidFile);
    const fresh = dateOnlyFromToday(asteroidList.map(rock => rock.approachDate));
    asteroidList.forEach(rock => rock.approachDate = fresh(rock.approachDate));
    return asteroidList;
}

async function getAllAsteroids() {
    const asteroidList = await readFreshAsteroids();
    // closest approach date first
    asteroidList.sort((a, b) => new Date(a.approachDate) - new Date(b.approachDate));
    return asteroidList;
}

async function getAsteroid(id) {
    const asteroidList = await readFreshAsteroids();
    return asteroidList.find(asteroid => asteroid.asteroidId === id);
}

export {
    getAllAsteroids,
    getAsteroid,
}
