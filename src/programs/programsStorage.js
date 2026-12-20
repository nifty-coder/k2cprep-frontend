import { sanitizePrograms } from './sanitize';

// Bump the version suffix whenever the stored shape changes; old keys are then ignored.
const KEY = 'k2c.programs.v1';

export const loadCachedPrograms = () => {
    try {
        const raw = window.localStorage.getItem(KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.programs)) return null;
        const programs = sanitizePrograms(parsed.programs);
        // A cache that lost entries to sanitizing is treated as corrupt.
        if (!programs || programs.length !== parsed.programs.length) return null;
        return programs;
    } catch {
        return null;
    }
};

export const saveCachedPrograms = (programs) => {
    try {
        window.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), programs }));
    } catch {
        // Storage unavailable or full: the cache is only an optimization.
    }
};
