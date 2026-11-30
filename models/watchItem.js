export default class WatchItem {
    watchItemId = null;
    type = null;          // "launch", "asteroid", or "iss"
    refId = null;         // launchId or asteroidId this item points to (null for iss)
    title = null;
    date = null;          // "YYYY-MM-DD"
    detail = null;
    badge = null;         // text on the badge, like "Go" or "Hazardous"
    badgeStatus = null;   // "good", "warn", or "bad" (matches my css classes)
    note = null;

    constructor (id, type, refId, title, date, detail, badge, badgeStatus, note) {
        this.watchItemId = id;
        this.type = type;
        this.refId = refId;
        this.title = title;
        this.date = date;
        this.detail = detail;
        this.badge = badge;
        this.badgeStatus = badgeStatus;
        this.note = note;
    }

}
