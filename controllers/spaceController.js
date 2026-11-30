import {getIssLocation, getSpaceWeather, getApod} from "../services/spaceService.js";

async function getIssLocationAPI(req, res) {
    res.json(await getIssLocation());
}

async function getSpaceWeatherAPI(req, res) {
    res.json(await getSpaceWeather());
}

async function getApodAPI(req, res) {
    res.json(await getApod());
}

export {
    getIssLocationAPI,
    getSpaceWeatherAPI,
    getApodAPI,
}
