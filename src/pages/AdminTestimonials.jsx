import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Loader2, LogIn, LogOut, RefreshCw, ShieldAlert, WifiOff } from 'lucide-react';
import { isFirebaseConfigured, onAuthChange, signInWithGoogle, signOutUser } from '../firebase';
import {
    createTestimonial,
    deleteTestimonial,
    fetchSession,
    fetchTestimonials,
    replaceTestimonial,
} from '../components/admin/adminApi';
import TestimonialCard from '../components/testimonials/TestimonialCard';
import TestimonialForm from '../components/admin/TestimonialForm';
import { emptyValues, toFormValues, toPayload } from '../components/admin/formValues';
import TestimonialTable from '../components/admin/TestimonialTable';

const primaryBtn = 'inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40';
const secondaryBtn = 'inline-flex items-center justify-center gap-2 bg-white border-2 border-gray-300 text-gray-700 hover:border-primary hover:text-primary font-bold px-6 py-3 rounded-lg transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40';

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

// While mounted, tell crawlers not to index this page. Restores the previous tag on unmount.
const useNoIndex = () => {
    useEffect(() => {
        let meta = document.querySelector('meta[name="robots"]');
        const created = !meta;
        const previous = meta ? meta.getAttribute('content') : null;
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', 'robots');
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', 'noindex, nofollow');
        return () => {
            if (created) meta.remove();
            else meta.setAttribute('content', previous ?? 'index, follow');
        };
    }, []);
};

const Panel = ({ icon: Icon, title, children }) => (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow-md border border-gray-100 p-8 text-center space-y-4">
        {Icon && <Icon className="h-10 w-10 text-accent mx-auto" aria-hidden="true" />}
        <h2 className="text-xl font-black text-primary">{title}</h2>
        {children}
    </div>
);

const ConfirmDialog = ({ dialog, onClose }) => {
    const cancelRef = useRef(null);
    useEffect(() => {
        if (!dialog) return undefined;
        cancelRef.current?.focus();
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [dialog, onClose]);
    if (!dialog) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body"
                className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
                <h2 id="confirm-title" className="text-xl font-black text-primary">{dialog.title}</h2>
                <p id="confirm-body" className="text-gray-700 break-words">{dialog.message}</p>
                <div className="flex flex-wrap justify-end gap-3">
                    <button ref={cancelRef} type="button" onClick={onClose} className={secondaryBtn}>{dialog.cancelLabel || 'Cancel'}</button>
                    <button type="button" onClick={() => { const fn = dialog.onConfirm; onClose(); fn(); }}
                        className="inline-flex items-center justify-center bg-red-700 hover:bg-red-800 text-white font-bold px-6 py-3 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                        {dialog.confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

const AdminTestimonials = () => {
    useNoIndex();

    const [authState, setAuthState] = useState(isFirebaseConfigured ? 'init' : 'unconfigured');
    // init | unconfigured | signed-out | signing-in | checking | unauthorized | unreachable | authorized
    const [authMessage, setAuthMessage] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [signedInEmail, setSignedInEmail] = useState('');
    const checkId = useRef(0);

    const [items, setItems] = useState([]);
    const [listStatus, setListStatus] = useState('loading'); // loading | error | ready
    const [listError, setListError] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [values, setValues] = useState(emptyValues);
    const [baseline, setBaseline] = useState(() => JSON.stringify(emptyValues()));
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(null); // {type, text}
    const [dialog, setDialog] = useState(null);
    const topRef = useRef(null);

    const dirty = useMemo(() => JSON.stringify(values) !== baseline, [values, baseline]);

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

    const loadList = useCallback(async () => {
        try {
            setItems(await fetchTestimonials());
            setListStatus('ready');
            setListError('');
        } catch (err) {
            setListError(err.message || 'Could not load testimonials.');
            setListStatus('error');
        }
    }, []);

    useEffect(() => {
        if (authState === 'authorized') loadList();
    }, [authState, loadList]);

    useEffect(() => {
        if (!dirty) return undefined;
        const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [dirty]);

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

    const resetForm = () => {
        const fresh = emptyValues();
        setEditingId(null);
        setValues(fresh);
        setBaseline(JSON.stringify(fresh));
        setErrors({});
    };

    const guardDiscard = (title, confirmLabel, action) => {
        if (!dirty) { action(); return; }
        setDialog({
            title,
            message: 'You have unsaved changes. They will be lost if you continue.',
            confirmLabel,
            cancelLabel: 'Keep editing',
            onConfirm: action,
        });
    };

    const doSignOut = async () => {
        resetForm();
        setNotice(null);
        try { await signOutUser(); } catch { /* listener handles state */ }
    };

    const handleEdit = (t) => {
        guardDiscard('Discard unsaved changes?', 'Discard and edit', () => {
            const v = toFormValues(t);
            setEditingId(t.id);
            setValues(v);
            setBaseline(JSON.stringify(v));
            setErrors({});
            setNotice(null);
            topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    };

    const handleChange = (patch) => {
        setValues((v) => ({ ...v, ...patch }));
        setErrors((e) => {
            const next = { ...e };
            Object.keys(patch).forEach((k) => delete next[k]);
            return next;
        });
    };

    // Shared error handling for create/update/toggle/delete.
    const handleWriteError = async (err, what) => {
        if (err.status === 401) {
            setNotice({ type: 'error', text: err.message });
            return;
        }
        if (err.status === 503) {
            await loadList();
            setNotice({
                type: 'warning',
                text: `The server could not confirm that ${what}. It may have been applied. Check the list below before trying again.`,
            });
            return;
        }
        if (err.status === 403) {
            setNotice({ type: 'error', text: 'Your account is not authorized to make changes.' });
            return;
        }
        setNotice({ type: 'error', text: err.message || `Could not ${what}.` });
    };

    const handleSubmit = async () => {
        if (savingRef.current) return;
        savingRef.current = true;
        setSaving(true);
        setNotice(null);
        setErrors({});
        const isEdit = editingId !== null;
        try {
            if (isEdit) await replaceTestimonial(editingId, toPayload(values));
            else await createTestimonial(toPayload(values));
            const reviewer = values.reviewerName.trim();
            resetForm();
            await loadList();
            setNotice({ type: 'success', text: isEdit ? `Saved changes to ${reviewer}'s testimonial.` : `Added ${reviewer}'s testimonial.` });
        } catch (err) {
            if (err.status === 400 && err.errors) {
                setErrors(err.errors);
                setNotice({ type: 'error', text: err.message || 'Please fix the highlighted fields.' });
            } else if (err.status === 404 && isEdit) {
                await loadList();
                setNotice({ type: 'error', text: 'That testimonial no longer exists. Your edits are still in the form; clear it to start fresh.' });
            } else {
                await handleWriteError(err, isEdit ? 'your changes were saved' : 'the testimonial was added');
            }
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    };

    const handleToggleVerified = async (t) => {
        if (busyId || savingRef.current) return;
        setBusyId(t.id);
        setNotice(null);
        try {
            const payload = {
                pictureUrl: t.pictureUrl || null,
                reviewerName: t.reviewerName,
                reviewerRole: t.reviewerRole,
                gradeLevel: t.gradeLevel,
                isVerified: !t.isVerified,
                reviewDate: t.reviewDate,
                categories: t.categories,
                quote: t.quote,
                rating: Number.isInteger(t.rating) ? t.rating : null,
            };
            const saved = await replaceTestimonial(t.id, payload);
            setItems((list) => list.map((x) => (x.id === t.id ? saved : x)));
            setNotice({ type: 'success', text: `${t.reviewerName} is now ${saved.isVerified ? 'verified' : 'unverified'}.` });
        } catch (err) {
            if (err.status === 404) await loadList();
            await handleWriteError(err, 'the change was saved');
        } finally {
            setBusyId(null);
        }
    };

    const confirmDelete = (t) => {
        setDialog({
            title: 'Delete testimonial?',
            message: `This permanently deletes ${t.reviewerName}'s testimonial. This cannot be undone.`,
            confirmLabel: 'Delete',
            onConfirm: () => performDelete(t),
        });
    };

    const performDelete = async (t) => {
        if (busyId || savingRef.current) return;
        setBusyId(t.id);
        setNotice(null);
        try {
            await deleteTestimonial(t.id);
            setItems((list) => list.filter((x) => x.id !== t.id));
            if (editingId === t.id) resetForm();
            setNotice({ type: 'success', text: `Deleted ${t.reviewerName}'s testimonial.` });
        } catch (err) {
            if (err.status === 404) {
                await loadList();
                setNotice({ type: 'warning', text: `${t.reviewerName}'s testimonial was already gone.` });
            } else {
                await handleWriteError(err, 'the deletion was applied');
            }
        } finally {
            setBusyId(null);
        }
    };

    const preview = { ...values, pictureUrl: values.pictureUrl.trim() || null, rating: values.rating };

    const noticeStyle = {
        success: 'bg-green-50 border-green-300 text-green-900',
        warning: 'bg-amber-50 border-amber-300 text-amber-900',
        error: 'bg-red-50 border-red-300 text-red-900',
    };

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
            <Panel icon={LogIn} title="Sign in to manage testimonials">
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
                    <p className="text-sm text-gray-600 break-words">Signed in as <span className="font-bold text-primary">{adminEmail}</span></p>
                    <button type="button" onClick={() => guardDiscard('Sign out and discard changes?', 'Discard and sign out', doSignOut)}
                        className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                        <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                    </button>
                </div>

                {notice && (
                    <div role={notice.type === 'success' ? 'status' : 'alert'} className={`border rounded-lg p-4 font-semibold break-words ${noticeStyle[notice.type]}`}>
                        {notice.text}
                    </div>
                )}

                <div ref={topRef} className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start scroll-mt-24">
                    <TestimonialForm
                        values={values}
                        errors={errors}
                        saving={saving}
                        isEditing={editingId !== null}
                        dirty={dirty}
                        onChange={handleChange}
                        onSubmit={handleSubmit}
                        onCancel={() => guardDiscard('Discard unsaved changes?', 'Discard', resetForm)}
                    />
                    <div className="space-y-3 xl:sticky xl:top-24">
                        <h2 className="text-xl font-black text-primary">Live preview</h2>
                        <TestimonialCard testimonial={preview} />
                    </div>
                </div>

                <section aria-labelledby="existing-heading">
                    <h2 id="existing-heading" className="text-xl font-black text-primary mb-4">Existing testimonials</h2>
                    {listStatus === 'loading' && (
                        <div role="status" className="text-gray-600 font-medium py-8">
                            <Loader2 className="h-6 w-6 animate-spin inline mr-2 text-accent" aria-hidden="true" />Loading testimonials…
                        </div>
                    )}
                    {listStatus === 'error' && (
                        <div role="alert" className="bg-white rounded-xl shadow-md border border-red-100 p-6 text-center space-y-3">
                            <p className="text-gray-700 break-words">{listError}</p>
                            <button type="button" onClick={() => { setListStatus('loading'); loadList(); }} className={primaryBtn}>
                                <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
                            </button>
                        </div>
                    )}
                    {listStatus === 'ready' && items.length === 0 && (
                        <p className="bg-white rounded-xl border border-gray-100 shadow-md p-8 text-center text-gray-600">No testimonials yet. Add the first one above.</p>
                    )}
                    {listStatus === 'ready' && items.length > 0 && (
                        <TestimonialTable items={items} busy={busyId} editingId={editingId}
                            onEdit={handleEdit} onDelete={confirmDelete} onToggleVerified={handleToggleVerified} />
                    )}
                </section>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen">
            <section className="py-12 bg-primary">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Manage Testimonials</h1>
                    <div className="h-1.5 w-20 bg-accent rounded-full mt-4"></div>
                </div>
            </section>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">{body}</div>
            <ConfirmDialog dialog={dialog} onClose={() => setDialog(null)} />
        </div>
    );
};

export default AdminTestimonials;
