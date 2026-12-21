import { apiUrl } from '@/config/apiUrl';

// The published testimonials. Throws an Error with a readable message on a bad response.
export const fetchPublicTestimonials = async (signal) => {
    const response = await fetch(`${apiUrl}/api/testimonials`, { signal });
    let body = null;
    try {
        body = await response.json();
    } catch {
        body = null;
    }
    if (!response.ok || !body || body.status !== 'success' || !Array.isArray(body.data)) {
        throw new Error(body?.message || `Request failed (${response.status})`);
    }
    return body.data;
};
