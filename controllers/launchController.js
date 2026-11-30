import {getAllLaunches, getLaunch} from "../services/launchService.js";

// Express 5 passes errors from async handlers to the error handler in app.js,
// so these don't need their own try/catch.
async function getLaunchListAPI(req, res) {
    res.json(await getAllLaunches());
}

async function getLaunchAPI(req, res) {
    // URL params are always strings, so convert to a number to match launchId
    const launch = await getLaunch(Number(req.params.id));
    if (!launch) {
        return res.status(404).json({message: "Launch not found"});
    }
    res.json(launch);
}

export {
    getLaunchListAPI,
    getLaunchAPI,
}
