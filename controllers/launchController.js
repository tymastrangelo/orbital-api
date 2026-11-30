import {getAllLaunches, getLaunch} from "../services/launchService.js";

async function getLaunchListAPI(req, res) {
    try {
        const launchList = await getAllLaunches();
        res.json(launchList);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load launches"});
    }
}

async function getLaunchAPI(req, res) {
    try {
        // URL params are always strings, so convert to a number to match launchId
        const launch = await getLaunch(Number(req.params.id));
        if (!launch) {
            return res.status(404).json({message: "Launch not found"});
        }
        res.json(launch);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load launch"});
    }
}

export {
    getLaunchListAPI,
    getLaunchAPI,
}
