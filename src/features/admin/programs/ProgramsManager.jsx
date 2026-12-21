import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pencil, RefreshCw } from 'lucide-react';
import {
    createProgram,
    deleteProgram,
    fetchAdminPrograms,
    replaceProgram,
    reorderPrograms,
} from '../api/adminApi';
import { useAdminShell } from '../components/AdminShellContext';
import { noticeStyle, primaryBtn } from '../components/adminStyles';
import ProgramList from './ProgramList';
import ProgramEditor from './ProgramEditor';
import ProgramCard from '@/features/programs/components/ProgramCard';
import SatAdmin from '../sat/SatAdmin';
import {
    emptyProgramValues,
    snapshot,
    toFormValues,
    toPayload,
    toPreviewProgram,
} from './programForm';
import { sanitizePrograms } from '@/features/programs/lib/sanitize';
import { usePrograms } from '@/features/programs/state/ProgramsContext';

const ProgramsManager = () => {
    const { setDirty, guardDiscard, openDialog } = useAdminShell();
    const { refresh: refreshPublic } = usePrograms();

    const [programs, setPrograms] = useState([]);
    const [listStatus, setListStatus] = useState('loading'); // loading | error | ready
    const [listError, setListError] = useState('');

    // editing: null = list view; { isNew, id, usage } = editor view
    const [editing, setEditing] = useState(null);
    const [values, setValues] = useState(emptyProgramValues);
    const [baseline, setBaseline] = useState(() => snapshot(emptyProgramValues()));
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(null);
    const topRef = useRef(null);
    const [satOpen, setSatOpen] = useState(false);

    const dirty = editing !== null && snapshot(values) !== baseline;

    useEffect(() => {
        setDirty(dirty);
        return () => setDirty(false);
    }, [dirty, setDirty]);

    const loadList = useCallback(async () => {
        try {
            const data = sanitizePrograms(await fetchAdminPrograms());
            if (!data) throw new Error('The server sent back something unexpected.');
            setPrograms(data);
            setListStatus('ready');
            setListError('');
            return data;
        } catch (err) {
            setListError(err.message || 'Could not load programs.');
            setListStatus('error');
            return null;
        }
    }, []);

    useEffect(() => {
        loadList();
    }, [loadList]);

    const openEditor = (nextEditing, nextValues) => {
        setEditing(nextEditing);
        setValues(nextValues);
        setBaseline(snapshot(nextValues));
        setErrors({});
        setNotice(null);
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleNew = () => openEditor({ isNew: true, id: null, usage: {} }, emptyProgramValues());
    const handleEdit = (program) => openEditor({ isNew: false, id: program.id, usage: program.usage }, toFormValues(program));

    const closeEditor = () => {
        setEditing(null);
        setErrors({});
    };
    const handleBack = () => guardDiscard('Discard unsaved changes?', 'Discard', closeEditor);

    const handleChange = (patch) => {
        setValues((v) => ({ ...v, ...patch }));
        setErrors((e) => {
            const next = { ...e };
            Object.keys(patch).forEach((k) => delete next[k]);
            if ('image' in patch) delete next.image;
            return next;
        });
    };

    // Group/item edits. A field edit clears that field's error; structural changes (add, remove,
    // reorder) clear all group errors because their paths are index based and would now point elsewhere.
    const handleGroups = (updater, errorPath) => {
        setValues((v) => ({ ...v, groups: updater(v.groups) }));
        setErrors((e) => {
            const next = { ...e };
            if (errorPath) delete next[errorPath];
            else Object.keys(next).forEach((k) => { if (k === 'groups' || k.startsWith('groups.')) delete next[k]; });
            return next;
        });
    };

    const handleWriteError = async (err, what) => {
        if (err.status === 401) { setNotice({ type: 'error', text: err.message }); return; }
        if (err.status === 403) { setNotice({ type: 'error', text: 'Your account is not authorized to make changes.' }); return; }
        if (err.status === 503) {
            await loadList();
            setNotice({
                type: 'warning',
                text: `The server could not confirm that ${what}. It may have been applied. Check the list before trying again.`,
            });
            return;
        }
        setNotice({ type: 'error', text: err.message || `Could not ${what}.` });
    };

    const adoptSaved = async (saved, text) => {
        const list = await loadList();
        refreshPublic();
        const fresh = list?.find((p) => p.id === saved.id) || sanitizePrograms([saved])?.[0] || saved;
        const nextValues = toFormValues(fresh);
        setEditing({ isNew: false, id: fresh.id, usage: fresh.usage || {} });
        setValues(nextValues);
        setBaseline(snapshot(nextValues));
        setErrors({});
        setNotice({ type: 'success', text });
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleStale = async () => {
        let latest = null;
        try {
            latest = (sanitizePrograms(await fetchAdminPrograms()) || []).find((p) => p.id === editing.id) || null;
        } catch {
            return false;
        }
        if (!latest) {
            await loadList();
            setNotice({ type: 'error', text: 'This program was deleted by someone else. Your edits are still in the form.' });
            return true;
        }
        if (latest.updatedAt === values.updatedAt) return false; // a different kind of conflict
        setPrograms((list) => list.map((p) => (p.id === latest.id ? latest : p)));
        openDialog({
            title: 'This program was changed elsewhere',
            message: 'Someone saved a newer version while you were editing. Load the latest version (your edits are discarded), or keep editing and your next save will replace the newer version.',
            hideCancel: true,
            choices: [
                {
                    label: 'Load the latest version',
                    onClick: () => {
                        const fresh = toFormValues(latest);
                        setEditing((e) => ({ ...e, usage: latest.usage }));
                        setValues(fresh);
                        setBaseline(snapshot(fresh));
                        setErrors({});
                        setNotice({ type: 'success', text: 'Loaded the latest version.' });
                    },
                },
                {
                    label: 'Keep editing',
                    onClick: () => {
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
        const isNew = editing.isNew;
        try {
            const payload = toPayload(values, { isNew });
            const saved = isNew ? await createProgram(payload) : await replaceProgram(editing.id, payload);
            await adoptSaved(saved, isNew ? `Created ${saved.title || values.title}.` : `Saved changes to ${saved.title || values.title}.`);
        } catch (err) {
            if (err.status === 400 && err.errors) {
                setErrors(err.errors);
                setNotice({ type: 'error', text: err.message || 'Please fix the highlighted fields.' });
            } else if (err.status === 409 && !isNew && await handleStale()) {
                // handled: dialog or notice already shown
            } else if (err.status === 409) {
                setNotice({ type: 'error', text: err.message || 'The server could not accept this change.' });
                if (err.errors) setErrors(err.errors);
            } else if (err.status === 404 && !isNew) {
                await loadList();
                setNotice({ type: 'error', text: 'That program no longer exists. Your edits are still in the form.' });
            } else {
                await handleWriteError(err, isNew ? 'the program was created' : 'your changes were saved');
            }
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    };

    const handleToggleVisible = async (program) => {
        if (busyId || savingRef.current) return;
        setBusyId(program.id);
        setNotice(null);
        try {
            const payload = toPayload({ ...toFormValues(program), isVisible: !program.isVisible }, { isNew: false });
            const saved = sanitizePrograms([await replaceProgram(program.id, payload)])?.[0];
            if (saved) setPrograms((list) => list.map((p) => (p.id === program.id ? { ...saved, usage: program.usage } : p)));
            refreshPublic();
            setNotice({ type: 'success', text: `${program.title} is now ${program.isVisible ? 'hidden from' : 'shown on'} the website.` });
        } catch (err) {
            if (err.status === 409 || err.status === 404) {
                await loadList();
                setNotice({ type: 'error', text: `${program.title} was changed elsewhere, so nothing was saved. The list has been refreshed.` });
            } else if (err.status === 400) {
                setNotice({ type: 'error', text: err.message || 'This program has problems that must be fixed in the editor first.' });
            } else {
                await handleWriteError(err, 'the change was saved');
            }
        } finally {
            setBusyId(null);
        }
    };

    const handleMove = async (index, delta) => {
        if (busyId || savingRef.current) return;
        const target = index + delta;
        if (target < 0 || target >= programs.length) return;
        const next = [...programs];
        [next[index], next[target]] = [next[target], next[index]];
        const previous = programs;
        setPrograms(next);
        setBusyId(programs[index].id);
        setNotice(null);
        try {
            await reorderPrograms(next.map((p) => p.id));
            refreshPublic();
            setNotice({ type: 'success', text: `Moved ${programs[index].title} ${delta < 0 ? 'up' : 'down'}.` });
        } catch (err) {
            setPrograms(previous);
            if (err.status === 409) {
                await loadList();
                setNotice({ type: 'error', text: 'The list changed elsewhere, so the order was not saved. It has been refreshed.' });
            } else {
                await handleWriteError(err, 'the new order was saved');
            }
        } finally {
            setBusyId(null);
        }
    };

    const performDelete = async (program) => {
        if (busyId || savingRef.current) return;
        setBusyId(program.id);
        setNotice(null);
        try {
            await deleteProgram(program.id);
            setPrograms((list) => list.filter((p) => p.id !== program.id));
            refreshPublic();
            setNotice({ type: 'success', text: `Deleted ${program.title}.` });
        } catch (err) {
            if (err.status === 404) {
                await loadList();
                setNotice({ type: 'warning', text: `${program.title} was already gone.` });
            } else {
                await handleWriteError(err, 'the deletion was applied');
            }
        } finally {
            setBusyId(null);
        }
    };

    const confirmDelete = (program) => {
        const subjectCount = program.groups.reduce((n, g) => n + g.items.length, 0);
        const withSubjects = subjectCount > 0 ? ` and its ${subjectCount} ${subjectCount === 1 ? 'subject' : 'subjects'}` : '';
        openDialog({
            title: 'Delete program?',
            message: `This permanently deletes ${program.title}${withSubjects}. This cannot be undone. To keep it but take it off the website, use Hide instead.`,
            confirmLabel: 'Delete',
            onConfirm: () => performDelete(program),
        });
    };

    const preview = useMemo(() => toPreviewProgram(values), [values]);

    if (satOpen) return <SatAdmin onClose={() => setSatOpen(false)} />;

    return (
        <div className="space-y-8">
            {notice && (
                <div role={notice.type === 'success' ? 'status' : 'alert'} className={`border rounded-lg p-4 font-semibold break-words ${noticeStyle[notice.type]}`}>
                    {notice.text}
                </div>
            )}

            <div ref={topRef} className="scroll-mt-24" />

            {editing === null && (
                <section aria-labelledby="sat-card-heading" className="bg-white rounded-xl shadow-md border border-gray-100 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 id="sat-card-heading" className="text-lg font-black text-primary">SAT Prep</h2>
                        <p className="text-sm text-gray-600">Always shown first on the Programs page</p>
                    </div>
                    <button type="button" onClick={() => { setNotice(null); setSatOpen(true); }} disabled={Boolean(busyId)} className={primaryBtn}>
                        <Pencil className="h-4 w-4" aria-hidden="true" /> Edit SAT Prep
                    </button>
                </section>
            )}

            {editing === null && listStatus === 'loading' && (
                <div role="status" className="text-gray-600 font-medium py-8">
                    <Loader2 className="h-6 w-6 animate-spin inline mr-2 text-accent" aria-hidden="true" />Loading programs…
                </div>
            )}
            {editing === null && listStatus === 'error' && (
                <div role="alert" className="bg-white rounded-xl shadow-md border border-red-100 p-6 text-center space-y-3">
                    <p className="text-gray-700 break-words">{listError}</p>
                    <button type="button" onClick={() => { setListStatus('loading'); loadList(); }} className={primaryBtn}>
                        <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
                    </button>
                </div>
            )}
            {editing === null && listStatus === 'ready' && (
                <ProgramList programs={programs} busyId={busyId} onNew={handleNew} onEdit={handleEdit}
                    onToggleVisible={handleToggleVisible} onDelete={confirmDelete} onMove={handleMove} />
            )}

            {editing !== null && (
                <>
                    <ProgramEditor
                        values={values}
                        errors={errors}
                        isNew={editing.isNew}
                        saving={saving}
                        dirty={dirty}
                        usage={editing.usage}
                        programId={editing.id}
                        onChange={handleChange}
                        onGroups={handleGroups}
                        onSave={handleSave}
                        onBack={handleBack}
                        openDialog={openDialog}
                    />
                    <section id="program-preview" aria-labelledby="preview-heading" className="space-y-3 scroll-mt-24">
                        <h2 id="preview-heading" className="text-xl font-black text-primary">Live preview</h2>
                        <p className="text-sm text-gray-600">This is how the card looks on the Programs page. Buttons here do nothing.</p>
                        <ProgramCard program={preview} preview />
                    </section>
                </>
            )}
        </div>
    );
};

export default ProgramsManager;
