import {readDataFile} from "../daos/orbitalFileAccess.js";

// Asteroids are read only. Later this will pull from NASA NeoWs.
const asteroidFile = "asteroids.json";

async function getAllAsteroids() {
    const asteroidList = await readDataFile(asteroidFile);
    // closest approach date first
    asteroidList.sort((a, b) => new Date(a.approachDate) - new Date(b.approachDate));
    return asteroidList;
}

async function getAsteroid(id) {
    const asteroidList = await readDataFile(asteroidFile);
    return asteroidList.find(asteroid => asteroid.asteroidId === id);
}

export {
    getAllAsteroids,
    getAsteroid,
}
