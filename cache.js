const CACHE_CLEANUP_MS = 10 * 60 * 1000;

const cache = new Map();

function get(key) {
    return cache.get(key);
}

function set(key, value) {
    cache.set(key, value);
}

function clear() {
    cache.clear();
}

const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of cache) {
        if (now - entry.timestamp > CACHE_CLEANUP_MS) {
            cache.delete(key);
        }
    }
}, CACHE_CLEANUP_MS);

if (cleanupTimer.unref) {
    cleanupTimer.unref();
}

module.exports = { get, set, clear, _map: cache };