import {getIssLocation, getSpaceWeather, getApod} from "../services/spaceService.js";

async function getIssLocationAPI(req, res) {
    try {
        res.json(await getIssLocation());
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load ISS location"});
    }
}

async function getSpaceWeatherAPI(req, res) {
    try {
        res.json(await getSpaceWeather());
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load space weather"});
    }
}

async function getApodAPI(req, res) {
    try {
        res.json(await getApod());
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load picture of the day"});
    }
}

export {
    getIssLocationAPI,
    getSpaceWeatherAPI,
    getApodAPI,
}
