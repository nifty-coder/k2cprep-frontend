import { apiUrl } from '@/config/apiUrl';
import { getIdToken } from '../auth/firebase';

export class ApiError extends Error {
    constructor(message, { status = 0, errors = null } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

const parseBody = async (response) => {
    try {
        return await response.json();
    } catch {
        return null;
    }
};

const send = async (method, path, body, token) => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response;
    try {
        response = await fetch(`${apiUrl}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError('Could not reach the server. Check your connection and try again.', { status: 0 });
    }
    if (response.status === 204) return { status: 'success' };
    const data = await parseBody(response);
    if (!response.ok || !data || data.status !== 'success') {
        throw new ApiError(data?.message || `Request failed (${response.status})`, {
            status: response.status,
            errors: data?.errors || null,
        });
    }
    return data;
};

// Authenticated request. Fresh token per call; on 401 retry once with a force-refreshed token.
export const adminRequest = async (method, path, body) => {
    const token = await getIdToken();
    if (!token) throw new ApiError('You are signed out. Please sign in again.', { status: 401 });
    try {
        return await send(method, path, body, token);
    } catch (err) {
        if (err.status !== 401) throw err;
    }
    const fresh = await getIdToken(true);
    if (!fresh) throw new ApiError('You are signed out. Please sign in again.', { status: 401 });
    try {
        return await send(method, path, body, fresh);
    } catch (err) {
        if (err.status === 401) {
            throw new ApiError('Your session expired. Please sign in again.', { status: 401 });
        }
        throw err;
    }
};

export const fetchTestimonials = async () => (await send('GET', '/api/testimonials')).data;
export const fetchSession = async () => (await adminRequest('GET', '/api/admin/session')).data;
export const createTestimonial = async (payload) => (await adminRequest('POST', '/api/testimonials', payload)).data;
export const replaceTestimonial = async (id, payload) =>
    (await adminRequest('PUT', `/api/testimonials/${encodeURIComponent(id)}`, payload)).data;
export const deleteTestimonial = (id) => adminRequest('DELETE', `/api/testimonials/${encodeURIComponent(id)}`);

// Programs. Admin reads include hidden programs and a per-tag `usage` count from testimonials.
export const fetchAdminPrograms = async () => (await adminRequest('GET', '/api/admin/programs')).data;
export const createProgram = async (payload) => (await adminRequest('POST', '/api/programs', payload)).data;
export const replaceProgram = async (id, payload) =>
    (await adminRequest('PUT', `/api/programs/${encodeURIComponent(id)}`, payload)).data;
export const deleteProgram = (id) => adminRequest('DELETE', `/api/programs/${encodeURIComponent(id)}`);
export const reorderPrograms = async (ids) => (await adminRequest('PUT', '/api/programs/order', { ids })).data;

// SAT Prep is a single record; data is null until it is first saved.
export const fetchAdminSat = async () => (await adminRequest('GET', '/api/admin/sat-prep')).data;
export const replaceSat = async (payload) => (await adminRequest('PUT', '/api/sat-prep', payload)).data;

// Built-in visit counts and server health for the Monitoring tab.
export const fetchMetrics = async (days) => (await adminRequest('GET', `/api/admin/metrics?days=${encodeURIComponent(days)}`)).data;
export const clearMetricErrors = () => adminRequest('DELETE', '/api/admin/metrics/errors');
export const fetchHealth = async () => (await adminRequest('GET', '/api/admin/health')).data;
