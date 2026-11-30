import {getAllAsteroids, getAsteroid} from "../services/asteroidService.js";

async function getAsteroidListAPI(req, res) {
    try {
        const asteroidList = await getAllAsteroids();
        res.json(asteroidList);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load asteroids"});
    }
}

async function getAsteroidAPI(req, res) {
    try {
        const asteroid = await getAsteroid(Number(req.params.id));
        if (!asteroid) {
            return res.status(404).json({message: "Asteroid not found"});
        }
        res.json(asteroid);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load asteroid"});
    }
}

export {
    getAsteroidListAPI,
    getAsteroidAPI,
}
