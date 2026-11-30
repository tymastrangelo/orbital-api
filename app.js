import express from 'express';
import cors from 'cors';
import {getLaunchListAPI, getLaunchAPI} from './controllers/launchController.js';
import {getAsteroidListAPI, getAsteroidAPI} from './controllers/asteroidController.js';
import {getIssLocationAPI, getSpaceWeatherAPI, getApodAPI} from './controllers/spaceController.js';
import {
    getWatchItemListAPI,
    getWatchItemAPI,
    createWatchItemAPI,
    updateWatchItemAPI,
    deleteWatchItemAPI,
} from './controllers/watchItemController.js';

const myApp = express();
// my personal port number (9011 is my student API on chronos, so this one uses 9311)
const port = 9311;

// Parses JSON request bodies so req.body works for POST and PUT
myApp.use(express.json());

// Lets my ORBITAL frontend (different origin) call this API from the browser
myApp.use(cors());

// quick check that the server is up
myApp.get("/", (req, res) => {
    res.send("ORBITAL API is running");
});

// Launches (read only)
myApp.get("/launches", getLaunchListAPI)
myApp.get("/launch/:id", getLaunchAPI)

// Asteroids (read only)
myApp.get("/asteroids", getAsteroidListAPI)
myApp.get("/asteroid/:id", getAsteroidAPI)

// Dashboard feeds (read only)
myApp.get("/iss", getIssLocationAPI)
myApp.get("/spaceweather", getSpaceWeatherAPI)
myApp.get("/apod", getApodAPI)

// Watchlist (full CRUD)
myApp.get("/watchitems", getWatchItemListAPI)
myApp.get("/watchitem/:id", getWatchItemAPI)
myApp.post("/watchitem", createWatchItemAPI)
myApp.put("/watchitem/:id", updateWatchItemAPI)
myApp.delete("/watchitem/:id", deleteWatchItemAPI)

// Anything that didn't match a route above gets a JSON 404 instead of Express's HTML page
myApp.use((req, res) => {
    res.status(404).json({message: "Route not found"});
});

// Catches errors from the routes and from express.json (bad JSON bodies) and always answers in JSON
myApp.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({message: "Request body is not valid JSON"});
    }
    if (error.type === "entity.too.large") {
        return res.status(413).json({message: "Request body is too large"});
    }
    console.error(error);
    res.status(500).json({message: "Something went wrong on the server"});
});

myApp.listen(port, onServerStartup)
    .on('error', (error) => {
        console.error(error);
    })

function onServerStartup() {
    console.log(`Starting ORBITAL API on http://localhost:${port} ...`)
}
