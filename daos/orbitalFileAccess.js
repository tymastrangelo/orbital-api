import fs from 'fs/promises';

// All the data lives in JSON files in the files folder for now.
// Same idea as studentFileAccess.js from class, but one pair of functions
// works for every file so I don't need a separate DAO for each one.
const filesFolder = "files/";

export async function readDataFile(fileName) {
    const fileBuffer = await fs.readFile(filesFolder + fileName);
    return JSON.parse(fileBuffer.toString());
}

export async function writeDataFile(fileName, data) {
    // null, 2 keeps the file readable if I open it in WebStorm
    await fs.writeFile(filesFolder + fileName, JSON.stringify(data, null, 2));
}
