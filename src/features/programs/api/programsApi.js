import { apiUrl } from '@/config/apiUrl';
import { sanitizePrograms } from '../lib/sanitize';
import { sanitizeSat } from '@/features/sat-prep/lib/satSanitize';

const TIMEOUT_MS = 45000; // allows for a cold-starting host

// GETs a public endpoint and returns `parse(data)`. `parse` returns undefined for a bad payload.
// Throws an Error with a readable message on any failure.
const fetchPublic = async (path, parse, signal) => {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
    const forward = () => timeout.abort();
    signal?.addEventListener('abort', forward);
    try {
        const response = await fetch(`${apiUrl}${path}`, { signal: timeout.signal });
        let body = null;
        try {
            body = await response.json();
        } catch {
            body = null;
        }
        const result = body && body.status === 'success' ? parse(body.data) : undefined;
        if (!response.ok || result === undefined) {
            throw new Error(body?.message || `Request failed (${response.status})`);
        }
        return result;
    } catch (err) {
        if (signal?.aborted) throw err;
        if (err.name === 'AbortError') throw new Error('The server took too long to respond.');
        if (err instanceof TypeError) throw new Error('Could not reach the server.');
        throw err;
    } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', forward);
    }
};

// The visible programs.
export const fetchPublicPrograms = (signal) =>
    fetchPublic('/api/programs', (data) => sanitizePrograms(data) ?? undefined, signal);

// The SAT Prep record, or null when it has not been set up.
export const fetchPublicSat = (signal) => fetchPublic('/api/sat-prep', sanitizeSat, signal);
