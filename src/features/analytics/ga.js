// Google Analytics 4, loaded only after the visitor accepts the consent banner.
import { isAdminPath } from './metrics';

export const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
export const gaEnabled = Boolean(GA_ID);
export const OPEN_CONSENT_EVENT = 'k2c:open-consent';

const STORAGE_KEY = 'k2c.consent.v1';
let memoryConsent = null; // used when storage is blocked
let scriptAdded = false;
let lastViewPath = null;

export const readConsent = () => {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        if (value === 'granted' || value === 'denied') return value;
    } catch { /* storage blocked */ }
    return memoryConsent;
};

const writeConsent = (value) => {
    memoryConsent = value;
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch { /* storage blocked */ }
};

// Stops all GA traffic (including its automatic events) on admin pages and after a refusal.
export const syncGaForPath = (path) => {
    if (isAdminPath(path)) lastViewPath = null; // so returning to the site counts again
    if (gaEnabled) window[`ga-disable-${GA_ID}`] = isAdminPath(path) || readConsent() !== 'granted';
};

export const sendGaPageView = (path, title) => {
    if (!scriptAdded || readConsent() !== 'granted' || isAdminPath(path) || path === lastViewPath) return;
    lastViewPath = path;
    window.gtag('event', 'page_view', {
        page_path: path,
        page_title: title,
        page_location: `${window.location.origin}${path}`,
    });
};

const enable = () => {
    syncGaForPath(window.location.pathname);
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    if (scriptAdded) return;
    scriptAdded = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false, anonymize_ip: true });
};

const deleteGaCookies = () => {
    const names = document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n === '_ga' || n.startsWith('_ga_'));
    const parts = window.location.hostname.split('.');
    // GA sets its cookies on the highest domain it can, so expire them at every level.
    const domains = ['', ...parts.map((_, i) => parts.slice(i).join('.')).filter((d) => d.includes('.'))];
    names.forEach((name) => {
        domains.forEach((domain) => {
            const scope = domain ? `; domain=.${domain}` : '';
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${scope}`;
        });
    });
};

export const setConsent = (value) => {
    if (!gaEnabled) return;
    writeConsent(value);
    if (value === 'granted') {
        enable();
        sendGaPageView(window.location.pathname, document.title);
        return;
    }
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
    syncGaForPath(window.location.pathname);
    lastViewPath = null;
    deleteGaCookies();
};

export const openConsentSettings = () => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));

let initialised = false;

export const initGa = () => {
    if (!gaEnabled || initialised) return;
    initialised = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
        // gtag.js expects the arguments object itself, not an array.
        window.dataLayer.push(arguments);
    };
    window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
    });
    if (readConsent() === 'granted') enable();
};
