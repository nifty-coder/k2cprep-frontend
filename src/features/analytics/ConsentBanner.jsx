import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { isAdminPath } from './metrics';
import { OPEN_CONSENT_EVENT, gaEnabled, readConsent, setConsent } from './ga';

const choiceBtn = 'h-11 flex-1 sm:flex-none sm:w-32 rounded-lg border-2 border-primary bg-white text-sm font-bold text-primary hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40';

const ConsentBanner = () => {
    const { pathname } = useLocation();
    const [open, setOpen] = useState(() => gaEnabled && readConsent() === null);
    const boxRef = useRef(null);
    const openerRef = useRef(null);

    useEffect(() => {
        if (!gaEnabled) return undefined;
        const reopen = () => {
            openerRef.current = document.activeElement;
            setOpen(true);
            // Reopened on request, so move focus to it (on first visit focus is left alone).
            setTimeout(() => boxRef.current?.focus(), 0);
        };
        window.addEventListener(OPEN_CONSENT_EVENT, reopen);
        return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
    }, []);

    if (!gaEnabled || !open || isAdminPath(pathname)) return null;

    const choose = (value) => {
        setConsent(value);
        setOpen(false);
        openerRef.current?.focus?.();
        openerRef.current = null;
    };

    return (
        <div
            ref={boxRef}
            role="dialog"
            aria-labelledby="consent-title"
            aria-describedby="consent-text"
            tabIndex={-1}
            className="fixed inset-x-3 bottom-3 z-40 mx-auto max-h-[60vh] max-w-2xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 shadow-2xl focus:outline-none mb-[env(safe-area-inset-bottom)]"
        >
            <h2 id="consent-title" className="text-sm font-black text-primary">Cookies</h2>
            <p id="consent-text" className="mt-1 text-sm text-gray-700">
                We use cookies from Google Analytics to understand how visitors use our site. You can accept or decline; the site works the same either way.{' '}
                <Link to="/privacy" className="font-semibold text-accent underline">Privacy Policy</Link>
            </p>
            <div className="mt-3 flex justify-end gap-3">
                <button type="button" onClick={() => choose('granted')} className={choiceBtn}>Accept</button>
                <button type="button" onClick={() => choose('denied')} className={choiceBtn}>Decline</button>
            </div>
        </div>
    );
};

export default ConsentBanner;
