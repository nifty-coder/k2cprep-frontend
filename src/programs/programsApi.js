import { apiUrl } from '../../apiUrl';
import { sanitizePrograms } from './sanitize';

const TIMEOUT_MS = 45000; // allows for a cold-starting host

// Fetches the visible programs. Throws an Error with a readable message on any failure.
export const fetchPublicPrograms = async (signal) => {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
    const forward = () => timeout.abort();
    signal?.addEventListener('abort', forward);
    try {
        const response = await fetch(`${apiUrl}/api/programs`, { signal: timeout.signal });
        let body = null;
        try {
            body = await response.json();
        } catch {
            body = null;
        }
        const programs = body && body.status === 'success' ? sanitizePrograms(body.data) : null;
        if (!response.ok || !programs) {
            throw new Error(body?.message || `Request failed (${response.status})`);
        }
        return programs;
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
