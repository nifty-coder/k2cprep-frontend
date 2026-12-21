import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, LogIn, LogOut, RefreshCw, ShieldAlert, WifiOff } from 'lucide-react';
import { isFirebaseConfigured, onAuthChange, signInWithGoogle, signOutUser } from '../auth/firebase';
import { fetchSession } from '../api/adminApi';
import ConfirmDialog from './ConfirmDialog';
import { AdminShellContext } from './AdminShellContext';
import { primaryBtn, secondaryBtn } from './adminStyles';
import { useNoIndex } from '@/hooks/useNoIndex';

const signInErrorMessage = (err) => {
    switch (err?.code) {
        case 'auth/popup-blocked':
            return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.';
        case 'auth/unauthorized-domain':
            return 'This website address is not authorized for sign-in. Add it under Firebase Authentication > Settings > Authorized domains.';
        case 'auth/network-request-failed':
            return 'Network error while signing in. Check your connection and try again.';
        default:
            return 'Sign-in failed. Please try again.';
    }
};

const Panel = ({ icon: Icon, title, children }) => (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-8 text-center space-y-4">
        {Icon && <Icon className="h-10 w-10 text-accent mx-auto" aria-hidden="true" />}
        <h2 className="text-xl font-black text-primary">{title}</h2>
        {children}
    </div>
);

const NAV = [
    { to: '/admin/testimonials', label: 'Testimonials' },
    { to: '/admin/programs', label: 'Programs' },
    { to: '/admin/monitoring', label: 'Monitoring' },
];

const TITLES = { '/admin/programs': 'Manage Programs', '/admin/testimonials': 'Manage Testimonials', '/admin/monitoring': 'Site Monitoring' };

// Sign-in gate, page header and shared plumbing for every /admin page. Pages render in the Outlet
// once the signed-in account is confirmed as an admin, and reach the shell through useAdminShell().
const AdminShell = () => {
    useNoIndex();
    const location = useLocation();
    const navigate = useNavigate();

    const [authState, setAuthState] = useState(isFirebaseConfigured ? 'init' : 'unconfigured');
    // init | unconfigured | signed-out | signing-in | checking | unauthorized | unreachable | authorized
    const [authMessage, setAuthMessage] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [signedInEmail, setSignedInEmail] = useState('');
    const checkId = useRef(0);
    const [dialog, setDialog] = useState(null);
    const dirtyRef = useRef(false);

    const closeDialog = useCallback(() => setDialog(null), []);
    const setDirty = useCallback((value) => { dirtyRef.current = Boolean(value); }, []);

    const guardDiscard = useCallback((title, confirmLabel, action) => {
        if (!dirtyRef.current) { action(); return; }
        setDialog({
            title,
            message: 'You have unsaved changes. They will be lost if you continue.',
            confirmLabel,
            cancelLabel: 'Keep editing',
            onConfirm: () => { dirtyRef.current = false; action(); },
        });
    }, []);

    const runSessionCheck = useCallback(async () => {
        const id = ++checkId.current;
        setAuthState('checking');
        setAuthMessage('');
        try {
            const session = await fetchSession();
            if (id !== checkId.current) return;
            setAdminEmail(session?.email || '');
            setAuthState('authorized');
        } catch (err) {
            if (id !== checkId.current) return;
            if (err.status === 403) {
                setAuthState('unauthorized');
            } else if (err.status === 401) {
                setAuthMessage(err.message || 'Please sign in again.');
                setAuthState('signed-out');
                signOutUser().catch(() => {});
            } else {
                setAuthMessage(err.message || 'The server is unavailable.');
                setAuthState('unreachable');
            }
        }
    }, []);

    useEffect(() => {
        if (!isFirebaseConfigured) return undefined;
        return onAuthChange((user) => {
            if (user) {
                setSignedInEmail(user.email || '');
                runSessionCheck();
            } else {
                checkId.current += 1;
                setAdminEmail('');
                setSignedInEmail('');
                setAuthState((s) => (s === 'signing-in' ? s : 'signed-out'));
            }
        });
    }, [runSessionCheck]);

    // Reloading or closing the tab with unsaved edits asks first.
    useEffect(() => {
        const handler = (e) => {
            if (!dirtyRef.current) return;
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, []);

    // In-app links (the admin tabs, the site navbar and footer) ask before leaving unsaved edits.
    useEffect(() => {
        const onClick = (e) => {
            if (!dirtyRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const anchor = e.target instanceof Element ? e.target.closest('a[href]') : null;
            if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
            const url = new URL(anchor.href, window.location.href);
            if (url.origin !== window.location.origin) return;
            if (url.pathname === window.location.pathname && url.search === window.location.search) return;
            e.preventDefault();
            e.stopPropagation();
            setDialog({
                title: 'Leave this page?',
                message: 'You have unsaved changes. They will be lost if you continue.',
                confirmLabel: 'Discard and leave',
                cancelLabel: 'Keep editing',
                onConfirm: () => { dirtyRef.current = false; navigate(`${url.pathname}${url.search}${url.hash}`); },
            });
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, [navigate]);

    const handleSignIn = async () => {
        setAuthMessage('');
        setAuthState('signing-in');
        try {
            await signInWithGoogle();
        } catch (err) {
            if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
                setAuthState('signed-out');
                return;
            }
            setAuthMessage(signInErrorMessage(err));
            setAuthState('signed-out');
        }
    };

    const doSignOut = useCallback(async () => {
        dirtyRef.current = false;
        try { await signOutUser(); } catch { /* listener handles state */ }
    }, []);

    const context = useMemo(
        () => ({ adminEmail, setDirty, guardDiscard, openDialog: setDialog, closeDialog }),
        [adminEmail, setDirty, guardDiscard, closeDialog]
    );

    let body;
    if (authState === 'unconfigured') {
        body = (
            <Panel icon={AlertTriangle} title="Admin sign-in is not configured">
                <p className="text-gray-600">
                    Set VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN and VITE_FIREBASE_PROJECT_ID in the client environment, then rebuild.
                </p>
            </Panel>
        );
    } else if (authState === 'init' || authState === 'checking') {
        body = (
            <div role="status" className="text-center text-gray-600 font-medium py-16">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-accent" aria-hidden="true" />
                {authState === 'checking' ? 'Checking your access…' : 'Loading…'}
            </div>
        );
    } else if (authState === 'signed-out' || authState === 'signing-in') {
        body = (
            <Panel icon={LogIn} title="Sign in to manage the site">
                <p className="text-gray-600">Use the Google account that has been approved for K2C Prep admin access.</p>
                {authMessage && <p role="alert" className="text-sm font-semibold text-red-700">{authMessage}</p>}
                <button type="button" onClick={handleSignIn} disabled={authState === 'signing-in'} className={primaryBtn}>
                    {authState === 'signing-in' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    Sign in with Google
                </button>
            </Panel>
        );
    } else if (authState === 'unauthorized') {
        body = (
            <Panel icon={ShieldAlert} title="Not authorized">
                <p className="text-gray-600 break-words [overflow-wrap:anywhere]">
                    {signedInEmail
                        ? <>You're signed in as <span className="font-bold text-primary">{signedInEmail}</span>, which does not have admin access. Sign out and choose a different account.</>
                        : 'This Google account does not have admin access. Sign out and try a different account.'}
                </p>
                <button type="button" onClick={doSignOut} className={secondaryBtn}>
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                </button>
            </Panel>
        );
    } else if (authState === 'unreachable') {
        body = (
            <Panel icon={WifiOff} title="Server unavailable">
                <p className="text-gray-600 break-words">{authMessage || 'The server is not configured or cannot be reached.'}</p>
                <div className="flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={runSessionCheck} className={primaryBtn}>
                        <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
                    </button>
                    <button type="button" onClick={doSignOut} className={secondaryBtn}>Sign out</button>
                </div>
            </Panel>
        );
    } else {
        body = (
            <div className="space-y-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="min-w-0 text-sm text-gray-600 [overflow-wrap:anywhere]">Signed in as <span className="font-bold text-primary">{adminEmail}</span></p>
                    <button type="button" onClick={() => guardDiscard('Sign out and discard changes?', 'Discard and sign out', doSignOut)}
                        className="inline-flex items-center gap-2 min-h-11 lg:min-h-0 text-sm font-bold text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                        <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                    </button>
                </div>
                <Outlet />
            </div>
        );
    }

    return (
        <AdminShellContext.Provider value={context}>
            <div className="bg-gray-50 min-h-screen">
                <section className="py-8 sm:py-12 bg-primary">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">{TITLES[location.pathname.replace(/\/$/, '')] || 'Admin'}</h1>
                        <div className="h-1.5 w-20 bg-accent rounded-full mt-4"></div>
                        <nav aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2">
                            {NAV.map((link) => (
                                <NavLink key={link.to} to={link.to}
                                    className={({ isActive }) => `inline-flex items-center min-h-11 lg:min-h-0 px-4 py-2 rounded-full text-sm font-bold border-2 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 ${isActive ? 'bg-white text-primary border-white' : 'text-white border-white/40 hover:border-white'}`}>
                                    {link.label}
                                </NavLink>
                            ))}
                        </nav>
                    </div>
                </section>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">{body}</div>
                <ConfirmDialog dialog={dialog} onClose={closeDialog} />
            </div>
        </AdminShellContext.Provider>
    );
};

export default AdminShell;
