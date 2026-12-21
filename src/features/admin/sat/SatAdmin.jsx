import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { fetchAdminSat, replaceSat } from '../api/adminApi';
import { useAdminShell } from '../components/AdminShellContext';
import { noticeStyle, primaryBtn, secondaryBtn } from '../components/adminStyles';
import { snapshot } from '../programs/programForm';
import SatPrepCard from '@/features/sat-prep/components/SatPrepCard';
import { usePrograms } from '@/features/programs/state/ProgramsContext';
import { hasSatContent, sanitizeSat } from '@/features/sat-prep/lib/satSanitize';
import { emptySatValues, toFieldErrors, toFormValues, toPreviewRecord, toRequest } from './satForm';
import SatEditor from './SatEditor';

const fetchLatest = async () => {
    const record = sanitizeSat(await fetchAdminSat());
    if (record === undefined) throw new Error('The server sent back something unexpected.');
    return record;
};

// Loads, edits and saves the SAT Prep record.
const SatAdmin = ({ onClose }) => {
    const { setDirty, guardDiscard, openDialog } = useAdminShell();
    const { retrySat: refreshPublic } = usePrograms();

    const [loadStatus, setLoadStatus] = useState('loading'); // loading | error | ready
    const [loadError, setLoadError] = useState('');
    const [isNew, setIsNew] = useState(false);
    const [values, setValues] = useState(emptySatValues);
    const [baseline, setBaseline] = useState(() => snapshot(values));
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const [notice, setNotice] = useState(null);
    const topRef = useRef(null);

    const dirty = loadStatus === 'ready' && snapshot(values) !== baseline;

    useEffect(() => {
        setDirty(dirty);
        return () => setDirty(false);
    }, [dirty, setDirty]);

    const scrollToTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const adopt = useCallback((record) => {
        const next = toFormValues(record);
        setIsNew(!record);
        setValues(next);
        setBaseline(snapshot(next));
        setErrors({});
    }, []);

    const load = useCallback(async () => {
        try {
            adopt(await fetchLatest());
            setLoadStatus('ready');
        } catch (err) {
            setLoadError(err.message || 'Could not load SAT Prep.');
            setLoadStatus('error');
        }
    }, [adopt]);

    useEffect(() => {
        load();
        scrollToTop();
    }, [load]);

    const handleEdit = (patch, ...paths) => {
        setValues((v) => ({ ...v, ...patch(v) }));
        setErrors((e) => {
            const next = { ...e };
            paths.forEach((path) => delete next[path]);
            return next;
        });
    };

    // A 409: someone else saved (or removed) the record since it was loaded.
    const handleStale = async () => {
        let latest;
        try {
            latest = await fetchLatest();
        } catch {
            return false;
        }
        if (!latest) {
            if (!values.updatedAt) return false;
            setIsNew(true);
            setValues((v) => ({ ...v, updatedAt: null }));
            setNotice({ type: 'error', text: 'SAT Prep was removed elsewhere. Your edits are still in the form; saving will create it again.' });
            return true;
        }
        if (latest.updatedAt === values.updatedAt) return false; // a different kind of conflict
        openDialog({
            title: 'SAT Prep was changed elsewhere',
            message: 'Someone saved a newer version while you were editing. Load the latest version (your edits are discarded), or keep editing and your next save will replace the newer version.',
            hideCancel: true,
            choices: [
                {
                    label: 'Load the latest version',
                    onClick: () => {
                        adopt(latest);
                        setNotice({ type: 'success', text: 'Loaded the latest version.' });
                    },
                },
                {
                    label: 'Keep editing',
                    onClick: () => {
                        setIsNew(false);
                        setValues((v) => ({ ...v, updatedAt: latest.updatedAt }));
                        setNotice({ type: 'warning', text: 'Your edits are kept. Saving now will replace the newer version.' });
                    },
                },
            ],
        });
        return true;
    };

    const handleSave = async () => {
        if (savingRef.current) return;
        savingRef.current = true;
        setSaving(true);
        setNotice(null);
        setErrors({});
        const { payload, ids } = toRequest(values);
        try {
            const saved = sanitizeSat(await replaceSat(payload));
            adopt(saved || await fetchLatest());
            refreshPublic();
            setNotice({ type: 'success', text: isNew ? 'Created SAT Prep.' : 'Saved changes to SAT Prep.' });
            scrollToTop();
        } catch (err) {
            if (err.status === 400 && err.errors) {
                setErrors(toFieldErrors(err.errors, values, ids));
                setNotice({ type: 'error', text: err.message || 'Please fix the highlighted fields.' });
            } else if (err.status === 409 && await handleStale()) {
                // handled: dialog or notice already shown
            } else if (err.status === 403) {
                setNotice({ type: 'error', text: 'Your account is not authorized to make changes.' });
            } else if (err.status === 503) {
                setNotice({ type: 'warning', text: 'The server could not confirm that your changes were saved. They may have been applied. Check the Programs page before trying again.' });
            } else {
                setNotice({ type: 'error', text: err.message || 'Could not save your changes.' });
            }
            scrollToTop();
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    };

    const handleBack = () => guardDiscard('Discard unsaved changes?', 'Discard', onClose);
    const preview = useMemo(() => toPreviewRecord(values), [values]);

    return (
        <div className="space-y-8">
            <div ref={topRef} className="scroll-mt-24" />
            {notice && (
                <div role={notice.type === 'success' ? 'status' : 'alert'} className={`border rounded-lg p-4 font-semibold break-words ${noticeStyle[notice.type]}`}>
                    {notice.text}
                </div>
            )}

            {loadStatus === 'loading' && (
                <div role="status" className="text-gray-600 font-medium py-8">
                    <Loader2 className="h-6 w-6 animate-spin inline mr-2 text-accent" aria-hidden="true" />Loading SAT Prep…
                </div>
            )}
            {loadStatus === 'error' && (
                <div role="alert" className="bg-white rounded-xl shadow-md border border-red-100 p-6 text-center space-y-3">
                    <p className="text-gray-700 break-words">{loadError}</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <button type="button" onClick={() => { setLoadStatus('loading'); load(); }} className={primaryBtn}>
                            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
                        </button>
                        <button type="button" onClick={onClose} className={secondaryBtn}>
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all programs
                        </button>
                    </div>
                </div>
            )}

            {loadStatus === 'ready' && (
                <>
                    <SatEditor values={values} errors={errors} isNew={isNew} saving={saving} dirty={dirty}
                        onEdit={handleEdit} onSave={handleSave} onBack={handleBack} openDialog={openDialog} />
                    <section id="sat-preview" aria-labelledby="sat-preview-heading" className="space-y-3 scroll-mt-24">
                        <h2 id="sat-preview-heading" className="text-xl font-black text-primary">Live preview</h2>
                        <p className="text-sm text-gray-600">This is how the SAT Prep tab looks on the Programs page. Contact buttons here do nothing.</p>
                        {hasSatContent(preview) && <SatPrepCard record={preview} preview />}
                    </section>
                </>
            )}
        </div>
    );
};

export default SatAdmin;
