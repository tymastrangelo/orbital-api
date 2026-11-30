import WatchItem from '../models/watchItem.js'
import {readDataFile, writeDataFile} from "../daos/orbitalFileAccess.js";

// The watchlist is the part the user owns, so it gets full CRUD.
// Every change gets written back to the file so it's still there after a restart.
const watchItemFile = "watchitems.json";

// fields that are allowed to be changed with a PUT (not watchItemId)
const editableFields = ["type", "refId", "title", "date", "detail", "badge", "badgeStatus", "note"];

async function getAllWatchItems() {
    const watchItemList = await readDataFile(watchItemFile);
    // soonest first, same as the watchlist page shows them
    watchItemList.sort((a, b) => new Date(a.date) - new Date(b.date));
    return watchItemList;
}

async function getWatchItem(id) {
    const watchItemList = await readDataFile(watchItemFile);
    return watchItemList.find(item => item.watchItemId === id);
}

async function createWatchItem(type, refId, title, date, detail, badge, badgeStatus, note) {
    const watchItemList = await readDataFile(watchItemFile);

    // new id = one more than the biggest id in the file
    let nextId = 1;
    for (const item of watchItemList) {
        if (item.watchItemId >= nextId) {
            nextId = item.watchItemId + 1;
        }
    }

    const newItem = new WatchItem(nextId, type, refId, title, date, detail, badge, badgeStatus, note);
    watchItemList.push(newItem);
    await writeDataFile(watchItemFile, watchItemList);
    return newItem;
}

async function updateWatchItem(id, newValues) {
    const watchItemList = await readDataFile(watchItemFile);
    const item = watchItemList.find(item => item.watchItemId === id);
    if (!item) {
        return undefined;
    }
    // Only change the fields that were sent, keep the rest
    for (const field of editableFields) {
        if (newValues[field] !== undefined) {
            item[field] = newValues[field];
        }
    }
    await writeDataFile(watchItemFile, watchItemList);
    return item;
}

async function deleteWatchItem(id) {
    const watchItemList = await readDataFile(watchItemFile);
    const index = watchItemList.findIndex(item => item.watchItemId === id);
    if (index === -1) {
        return undefined;
    }
    watchItemList.splice(index, 1);
    await writeDataFile(watchItemFile, watchItemList);
    return id;
}

export {
    getAllWatchItems,
    getWatchItem,
    createWatchItem,
    updateWatchItem,
    deleteWatchItem,
}
