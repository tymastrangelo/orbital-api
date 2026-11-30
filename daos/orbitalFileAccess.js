import fs from 'fs/promises';
import path from 'path';
import {fileURLToPath} from 'url';

// All the data lives in JSON files in the files folder for now.
// Same idea as studentFileAccess.js from class, but one pair of functions
// works for every file so I don't need a separate DAO for each one.
// Built from this file's location so the API works no matter which folder it was started from
const filesFolder = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "files") + path.sep;

export async function readDataFile(fileName) {
    const fileBuffer = await fs.readFile(filesFolder + fileName);
    return JSON.parse(fileBuffer.toString());
}

export async function writeDataFile(fileName, data) {
    // null, 2 keeps the file readable if I open it in WebStorm
    // write to a temp file then rename, so a crash mid-write can't leave half a JSON file
    const tempName = filesFolder + fileName + ".tmp";
    await fs.writeFile(tempName, JSON.stringify(data, null, 2));
    await fs.rename(tempName, filesFolder + fileName);
}
