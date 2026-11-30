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
// PORT can override it, e.g. PORT=9400 node app.js
const port = process.env.PORT ?? 9311;

// Parses JSON request bodies so req.body works for POST and PUT
myApp.use(express.json());

// Lets my ORBITAL frontend (different origin) call this API from the browser.
// Open to any origin by default; set ALLOWED_ORIGIN (e.g. the frontend's URL) to lock it down.
// There is no login, so anyone who can reach this API can change the watchlist.
myApp.use(cors(process.env.ALLOWED_ORIGIN ? {origin: process.env.ALLOWED_ORIGIN} : undefined));

// Ids in the URL must be whole numbers like 12. Without this "1e0" counted as 1.
myApp.param("id", (req, res, next, id) => {
    if (!/^\d+$/.test(id)) {
        return res.status(400).json({message: "id must be a whole number"});
    }
    next();
});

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
