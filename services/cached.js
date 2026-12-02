// cached(key, ttlMs, loader): remember loader()'s result for ttlMs.
// If the loader fails, serve the last good value (even if stale); with none, throw.
// After a failure the loader is not retried for RETRY_MS, so a dead upstream doesn't add 8s to every request.
// ponytail: in memory, per process, one entry per key. Add a size cap if keys ever depend on user input.
const RETRY_MS = 30 * 1000;
const store = new Map();
const warned = new Set();

async function cached(key, ttlMs, loader) {
    const now = Date.now();
    const entry = store.get(key) ?? {};
    if (entry.hasValue && now < entry.expires) return entry.value;
    if (now < (entry.retryAt ?? 0)) {
        if (entry.hasValue) return entry.value;
        throw entry.error;
    }
    // share one in-flight request between concurrent callers
    entry.pending ??= loader().then(value => {
        Object.assign(entry, {value, hasValue: true, expires: Date.now() + ttlMs, retryAt: 0, error: null});
        warned.delete(key);
        return value;
    }, error => {
        Object.assign(entry, {retryAt: Date.now() + RETRY_MS, error});
        if (!warned.has(key)) {
            warned.add(key);
            console.warn(`[live feed] ${key} failed (${error.message}); ${entry.hasValue ? "serving last good value" : "using sample data"}`);
        }
        if (entry.hasValue) return entry.value;
        throw error;
    }).finally(() => { entry.pending = null; });
    store.set(key, entry);
    return entry.pending;
}

// live data if possible, otherwise whatever fallback() returns (the sample file). Never throws for upstream problems.
async function cachedOrFallback(key, ttlMs, loader, fallback) {
    try {
        return structuredClone(await cached(key, ttlMs, loader));
    } catch {
        return fallback();
    }
}

export {cached, cachedOrFallback}
