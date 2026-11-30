import {
    getAllWatchItems,
    getWatchItem,
    createWatchItem,
    updateWatchItem,
    deleteWatchItem,
} from "../services/watchItemService.js";

const validTypes = ["launch", "asteroid", "iss"];
const validBadgeStatuses = ["good", "warn", "bad"];

// Checks the values that were sent and returns an error message,
// or null if everything looks ok. Only checks fields that are actually there
// so it works for both POST (everything) and PUT (could be just a note).
function findWatchItemError(body) {
    if (body.type !== undefined && !validTypes.includes(body.type)) {
        return "type must be launch, asteroid, or iss";
    }
    if (body.badgeStatus !== undefined && !validBadgeStatuses.includes(body.badgeStatus)) {
        return "badgeStatus must be good, warn, or bad";
    }
    // dates are saved as YYYY-MM-DD, Date.parse alone lets junk like "1" through
    if (body.date !== undefined &&
        (typeof body.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.date) || isNaN(Date.parse(body.date)))) {
        return "date must be a real date like 2026-11-05";
    }
    if (body.title !== undefined && (typeof body.title !== "string" || body.title.trim() === "")) {
        return "title must be a non-empty string";
    }
    for (const field of ["detail", "badge", "note"]) {
        if (body[field] !== undefined && typeof body[field] !== "string") {
            return field + " must be a string";
        }
    }
    if (body.refId !== undefined && body.refId !== null && !Number.isInteger(body.refId)) {
        return "refId must be a whole number or null";
    }
    return null;
}

async function getWatchItemListAPI(req, res) {
    try {
        const watchItemList = await getAllWatchItems();
        res.json(watchItemList);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load watchlist"});
    }
}

async function getWatchItemAPI(req, res) {
    try {
        const item = await getWatchItem(Number(req.params.id));
        if (!item) {
            return res.status(404).json({message: "Watch item not found"});
        }
        res.json(item);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not load watch item"});
    }
}

async function createWatchItemAPI(req, res) {
    const body = req.body ?? {};
    const {type, refId, title, date, detail, badge, badgeStatus, note} = body;

    if (!type || !title || !date) {
        return res.status(400).json({message: "type, title, and date are required"});
    }
    const error = findWatchItemError(body);
    if (error) {
        return res.status(400).json({message: error});
    }

    try {
        // fill in defaults for anything optional that wasn't sent
        const newItem = await createWatchItem(
            type,
            refId ?? null,
            title,
            date,
            detail ?? "",
            badge ?? "",
            badgeStatus ?? "good",
            note ?? ""
        );
        res.status(201).json(newItem);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not create watch item"});
    }
}

async function updateWatchItemAPI(req, res) {
    const body = req.body ?? {};
    const error = findWatchItemError(body);
    if (error) {
        return res.status(400).json({message: error});
    }

    try {
        const item = await updateWatchItem(Number(req.params.id), body);
        if (!item) {
            return res.status(404).json({message: "Watch item not found"});
        }
        res.json(item);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not update watch item"});
    }
}

async function deleteWatchItemAPI(req, res) {
    try {
        const deletedId = await deleteWatchItem(Number(req.params.id));
        if (deletedId === undefined) {
            return res.status(404).json({message: "Watch item not found"});
        }
        // my API plan says DELETE sends back just the id that was removed
        res.json(deletedId);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Could not delete watch item"});
    }
}

export {
    getWatchItemListAPI,
    getWatchItemAPI,
    createWatchItemAPI,
    updateWatchItemAPI,
    deleteWatchItemAPI,
}
