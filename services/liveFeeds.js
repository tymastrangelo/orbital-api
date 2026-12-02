// One small client per upstream API. Each returns data already in the shape API_PLAN.md defines,
// and throws on any failure or unexpected shape so the caller (cachedOrFallback) can fall back.
// Override the base URLs with env vars (used to test the fallback); defaults are the real services.
const LL2 = process.env.LL2_URL ?? "https://ll.thespacedevs.com/2.2.0";
const NASA = process.env.NASA_URL ?? "https://api.nasa.gov";
const ISS_API = process.env.ISS_URL ?? "https://api.wheretheiss.at/v1";
const SWPC = process.env.SWPC_URL ?? "https://services.swpc.noaa.gov";
const nasaKey = () => process.env.NASA_API_KEY ?? "DEMO_KEY";

const HOUR = 60 * 60 * 1000;

async function getJson(url) {
    const res = await fetch(url, {signal: AbortSignal.timeout(8000), headers: {accept: "application/json"}});
    if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
    return res.json();
}

function need(ok, what) {
    if (!ok) throw new Error(`unexpected ${what} shape`);
}

// ---------- launches (Launch Library 2) ----------

// LL2 status abbrev -> go / tbd / delayed
function launchStatus(abbrev) {
    if (abbrev === "Go" || abbrev === "Success") return "go";
    if (abbrev === "TBC" || abbrev === "TBD") return "tbd";
    return "delayed";
}

// static fire, rollout, prop load, liftoff, orbit
function launchStage(netMs) {
    const hours = (netMs - Date.now()) / HOUR;
    if (hours <= 0) return 4;
    if (hours < 1) return 3;
    if (hours < 24) return 2;
    if (hours < 72) return 1;
    return 0;
}

// "Starlink Group 12-4 | Starlink..." -> mission part after the "|"
function missionName(launch) {
    const afterBar = launch.name.split("|").slice(1).join("|").trim();
    return launch.mission?.name || afterBar || launch.name;
}

// LL2 ids are uuids, ids here must be whole numbers: first 8 hex chars as a number (stable, < 2^32)
function numericId(uuid) {
    return parseInt(uuid.replaceAll("-", "").slice(0, 8), 16);
}

async function loadLaunches() {
    const data = await getJson(`${LL2}/launch/upcoming/?limit=15&mode=normal`);
    need(Array.isArray(data.results), "launches");
    const list = data.results
        .filter(l => l.id && l.net && Date.parse(l.net) > Date.now())
        .map(l => ({
            launchId: numericId(l.id),
            rocket: l.rocket?.configuration?.name ?? l.name.split("|")[0].trim(),
            mission: missionName(l),
            provider: l.launch_service_provider?.name ?? "Unknown",
            location: l.pad?.location?.name ?? "Unknown",
            launchDate: l.net,
            status: launchStatus(l.status?.abbrev),
            currentStage: launchStage(Date.parse(l.net)),
        }))
        .sort((a, b) => Date.parse(a.launchDate) - Date.parse(b.launchDate));
    need(list.length > 0, "launches (none upcoming)");
    return list;
}

// ---------- asteroids (NASA NeoWs) ----------

async function loadAsteroids() {
    const day = ms => new Date(ms).toISOString().substring(0, 10);
    const url = `${NASA}/neo/rest/v1/feed?start_date=${day(Date.now())}&end_date=${day(Date.now() + 2 * 86400000)}&api_key=${nasaKey()}`;
    const data = await getJson(url);
    need(data.near_earth_objects && typeof data.near_earth_objects === "object", "asteroids");
    const list = Object.values(data.near_earth_objects).flat().map(neo => {
        const approach = neo.close_approach_data[0];
        const meters = neo.estimated_diameter.meters;
        return {
            asteroidId: Number(neo.neo_reference_id),
            name: neo.name,
            approachDate: approach.close_approach_date,
            missDistanceKm: Math.round(Number(approach.miss_distance.kilometers)),
            minDiameterM: Math.round(meters.estimated_diameter_min),
            maxDiameterM: Math.round(meters.estimated_diameter_max),
            speedKmh: Math.round(Number(approach.relative_velocity.kilometers_per_hour)),
            hazardous: neo.is_potentially_hazardous_asteroid === true,
        };
    });
    need(list.length > 0 && list.every(a => Number.isSafeInteger(a.asteroidId) && Number.isFinite(a.missDistanceKm)), "asteroids");
    // closest approach date first, then nearest miss
    return list.sort((a, b) => a.approachDate.localeCompare(b.approachDate) || a.missDistanceKm - b.missDistanceKm);
}

// ---------- APOD ----------

// cut at the last sentence end (or word) before max characters
function shorten(text, max = 220) {
    text = text.replace(/\s+/g, " ").trim();
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    if (sentence > 80) return cut.slice(0, sentence + 1);
    return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\-]+$/, "") + "...";
}

// Backup when api.nasa.gov (often 503) is down: one image per day from NASA's Image Library.
async function loadLibraryPick() {
    const d = await getJson(`${process.env.NASA_IMAGES_URL ?? "https://images-api.nasa.gov"}/search?q=nebula%20galaxy%20hubble&media_type=image&page_size=100`);
    const items = d.collection.items.filter(i => i.links?.[0]?.href && i.data?.[0]?.title && i.data[0].description);
    need(items.length, "image library");
    const day = Math.floor(Date.now() / 86400000);
    const {data: [info], links: [image]} = items[day % items.length];
    return {
        date: new Date().toISOString().slice(0, 10),
        title: info.title,
        caption: info.photographer ? `Credit: ${info.photographer}` : "NASA Image and Video Library",
        explanation: shorten(info.description),
        imageUrl: image.href,
    };
}

async function loadApod() {
    try {
        return await loadRealApod();
    } catch (error) {
        console.warn(`[live feed] apod: ${error.message}; trying NASA image library`);
        return loadLibraryPick();
    }
}

async function loadRealApod() {
    const d = await getJson(`${NASA}/planetary/apod?api_key=${nasaKey()}&thumbs=true`);
    const imageUrl = d.media_type === "image" ? d.url : d.thumbnail_url;
    need(d.title && d.date && d.explanation && imageUrl, "apod");
    return {
        date: d.date,
        title: d.title,
        caption: d.copyright ? `Credit: ${d.copyright.replace(/\s+/g, " ").trim()}` : "NASA Astronomy Picture of the Day",
        explanation: shorten(d.explanation),
        imageUrl,
    };
}

// ---------- ISS (wheretheiss.at) ----------

const countryNames = new Intl.DisplayNames(["en"], {type: "region"});

// best effort: never throws
async function whatIsBelow(lat, lon) {
    try {
        const place = await getJson(`${ISS_API}/coordinates/${lat},${lon}`);
        const code = place.country_code;
        if (code && /^[A-Z]{2}$/.test(code)) return countryNames.of(code);
    } catch { /* fall through */ }
    return "Open ocean";
}

async function loadIss() {
    const d = await getJson(`${ISS_API}/satellites/25544`);
    need([d.latitude, d.longitude, d.altitude, d.velocity, d.timestamp].every(Number.isFinite), "iss");
    return {
        latitude: Number(d.latitude.toFixed(4)),
        longitude: Number(d.longitude.toFixed(4)),
        altitudeKm: Math.round(d.altitude),
        speedKmh: Math.round(d.velocity),
        over: await whatIsBelow(d.latitude.toFixed(4), d.longitude.toFixed(4)),
        timestamp: new Date(d.timestamp * 1000).toISOString().replace(".000Z", "Z"),
    };
}

// ---------- space weather (NOAA SWPC) ----------

// Kp 5 = G1 ... 9 = G5
function stormLevel(kp) {
    return kp >= 5 ? `G${Math.min(kp, 9) - 4}` : "None";
}

// X-ray flux (W/m2) -> "M1.2"
function fluxToClass(flux) {
    const letters = [["X", 1e-4], ["M", 1e-5], ["C", 1e-6], ["B", 1e-7], ["A", 1e-8]];
    const [letter, base] = letters.find(([, b]) => flux >= b) ?? ["A", 1e-8];
    return letter + (flux / base).toFixed(1);
}

async function currentFlareClass() {
    try {
        const latest = await getJson(`${SWPC}/json/goes/primary/xray-flares-latest.json`);
        if (/^[ABCMX]\d/.test(latest[0]?.current_class)) return latest[0].current_class;
    } catch { /* try the raw flux instead */ }
    try {
        const flux = await getJson(`${SWPC}/json/goes/primary/xrays-6-hour.json`);
        const long = flux.filter(r => r.energy === "0.1-0.8nm" && r.flux > 0).at(-1);
        if (long) return fluxToClass(long.flux);
    } catch { /* flare class is optional */ }
    return "A0.0";
}

async function loadSpaceWeather() {
    const rows = await getJson(`${SWPC}/products/noaa-planetary-k-index.json`);
    need(Array.isArray(rows) && rows.length > 0, "kp");
    const last = rows.at(-1);
    const raw = Array.isArray(last) ? last[1] : last.Kp ?? last.kp_index;   // old feed was arrays, new one is objects
    const kp = Math.round(Number(raw));
    need(Number.isFinite(kp), "kp");
    return {
        kpIndex: kp,
        flareClass: await currentFlareClass(),
        stormLevel: stormLevel(kp),
        updated: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
    };
}

export {loadLaunches, loadAsteroids, loadApod, loadIss, loadSpaceWeather, shorten, stormLevel, fluxToClass}
