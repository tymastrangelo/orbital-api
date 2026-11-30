import {getAllAsteroids, getAsteroid} from "../services/asteroidService.js";

async function getAsteroidListAPI(req, res) {
    res.json(await getAllAsteroids());
}

async function getAsteroidAPI(req, res) {
    const asteroid = await getAsteroid(Number(req.params.id));
    if (!asteroid) {
        return res.status(404).json({message: "Asteroid not found"});
    }
    res.json(asteroid);
}

export {
    getAsteroidListAPI,
    getAsteroidAPI,
}
