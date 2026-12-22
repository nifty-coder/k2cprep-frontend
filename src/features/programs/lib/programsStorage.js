import { sanitizePrograms } from './sanitize';
import { sanitizeSat } from '@/features/sat-prep/lib/satSanitize';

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

const SAT_KEY = 'k2c.satPrep.v1';

// Returns the cached record, null when the last visit found none set up, or undefined when nothing is cached.
export const loadCachedSat = () => {
    try {
        const parsed = JSON.parse(window.localStorage.getItem(SAT_KEY));
        return parsed ? sanitizeSat(parsed.sat) : undefined;
    } catch {
        return undefined;
    }
};

export const saveCachedSat = (sat) => {
    try {
        window.localStorage.setItem(SAT_KEY, JSON.stringify({ savedAt: Date.now(), sat }));
    } catch {
        // Storage unavailable or full: the cache is only an optimization.
    }
};
