// Cookieless visit counting sent to our own server. No identifiers, cookies or storage.
import { apiUrl } from '@/config/apiUrl';

const MAX_ERRORS_PER_LOAD = 5;
const EXTENSION_URL = /(chrome|moz|safari-web)-extension:\/\//;

export const isAdminPath = (path) => /^\/admin(\/|$)/i.test(path);

const metricsEnabled = () =>
    import.meta.env.VITE_DISABLE_METRICS !== 'true' && !navigator.webdriver;

const deviceType = () => {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    return width < 1024 ? 'tablet' : 'desktop';
};

const send = (event) => {
    const url = new URL(`${apiUrl || ''}/api/metrics/event`, window.location.origin);
    const json = JSON.stringify(event);
    // sendBeacon always includes credentials, which a cross-origin JSON post can't use without
    // credentialed CORS (and it would report success anyway), so it is for the same origin only.
    if (url.origin === window.location.origin && navigator.sendBeacon) {
        try {
            if (navigator.sendBeacon(url, new Blob([json], { type: 'application/json' }))) return;
        } catch { /* fall back to fetch */ }
    }
    fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        keepalive: true,
        credentials: 'omit',
    }).catch(() => {});
};

const track = (type, fields = {}) => {
    const path = window.location.pathname;
    if (!metricsEnabled() || isAdminPath(path)) return;
    send({ type, path: path.slice(0, 120), device: deviceType(), ...fields });
};

let lastPath = null;
let firstView = true;

// Once per route change; repeated effects for the same path (StrictMode) are ignored.
export const trackPageView = (path) => {
    if (path === lastPath) return false;
    lastPath = path;
    const referrer = firstView ? document.referrer : '';
    firstView = false;
    track('pageview', { referrer });
    return true;
};

export const trackPlanContactClick = (label) => track('plan_contact_click', { detail: String(label).slice(0, 80) });

let errorCount = 0;
let listening = false;

const reportError = (message, source = '') => {
    if (errorCount >= MAX_ERRORS_PER_LOAD || !message) return;
    if (EXTENSION_URL.test(source) || /ResizeObserver loop/i.test(message)) return;
    if (!metricsEnabled() || isAdminPath(window.location.pathname)) return;
    errorCount += 1;
    // Messages can quote page data, so drop query strings and email addresses.
    const detail = String(message)
        .replace(/(https?:\/\/[^\s?#]+)[?#][^\s)'"]*/g, '$1')
        .replace(/[^\s@'"<>]+@[^\s@'"<>]+\.[a-z]{2,}/gi, '[email]')
        .slice(0, 200);
    track('js_error', { detail });
};

export const startErrorTracking = () => {
    if (listening) return;
    listening = true;
    window.addEventListener('error', (event) => {
        reportError(event.message, `${event.filename || ''} ${event.error?.stack || ''}`);
    });
    window.addEventListener('unhandledrejection', (event) => {
        const reason = event.reason;
        const message = typeof reason === 'string' ? reason : reason?.message;
        reportError(message || 'Unhandled promise rejection', String(reason?.stack || ''));
    });
};
