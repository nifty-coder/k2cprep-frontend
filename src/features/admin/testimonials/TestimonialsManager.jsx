import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import {
    createTestimonial,
    deleteTestimonial,
    fetchAdminPrograms,
    fetchTestimonials,
    replaceTestimonial,
} from '../api/adminApi';
import { useAdminShell } from '../components/AdminShellContext';
import { noticeStyle, primaryBtn, secondaryBtn } from '../components/adminStyles';
import TestimonialCard from '@/features/testimonials/components/TestimonialCard';
import GradeFilter from '@/features/testimonials/components/GradeFilter';
import TestimonialForm from './TestimonialForm';
import { emptyValues, toFormValues, toPayload } from './formValues';
import TestimonialTable from './TestimonialTable';
import { buildGradeOptions, filterTestimonials, resolveGradeFilter } from '@/features/testimonials/lib/filters';
import { buildCategories, buildLabelMap } from '@/features/programs/lib/derive';

const TestimonialsManager = () => {
    const { setDirty, guardDiscard, openDialog } = useAdminShell();

    const [items, setItems] = useState([]);
    const [listStatus, setListStatus] = useState('loading'); // loading | error | ready
    const [listError, setListError] = useState('');
    const [adminPrograms, setAdminPrograms] = useState([]);
    const [programsState, setProgramsState] = useState('loading'); // loading | error | ready
    const [gradeFilter, setGradeFilter] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [values, setValues] = useState(emptyValues);
    const [baseline, setBaseline] = useState(() => JSON.stringify(emptyValues()));
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState(null); // {type, text}
    const topRef = useRef(null);

    const dirty = useMemo(() => JSON.stringify(values) !== baseline, [values, baseline]);

    const loadList = useCallback(async () => {
        try {
            const list = await fetchTestimonials();
            setItems(list);
            setListStatus('ready');
            setListError('');
            return list;
        } catch (err) {
            setListError(err.message || 'Could not load testimonials.');
            setListStatus('error');
        }
        return null;
    }, []);

    const loadPrograms = useCallback(async () => {
        setProgramsState('loading');
        try {
            setAdminPrograms(await fetchAdminPrograms());
            setProgramsState('ready');
        } catch {
            setProgramsState('error');
        }
    }, []);

    useEffect(() => {
        loadList();
        loadPrograms();
    }, [loadList, loadPrograms]);

    useEffect(() => {
        setDirty(dirty);
        return () => setDirty(false);
    }, [dirty, setDirty]);

    const resetForm = () => {
        const fresh = emptyValues();
        setEditingId(null);
        setValues(fresh);
        setBaseline(JSON.stringify(fresh));
        setErrors({});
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
            const saved = isEdit
                ? await replaceTestimonial(editingId, toPayload(values))
                : await createTestimonial(toPayload(values));
            const reviewer = values.reviewerName.trim();
            resetForm();
            const list = await loadList();
            setNotice({
                type: 'success',
                text: `${isEdit ? `Saved changes to ${reviewer}'s testimonial.` : `Added ${reviewer}'s testimonial.`}${filterNote(saved, list)}`,
            });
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
        openDialog({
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

    const categories = useMemo(() => buildCategories(adminPrograms, { includeHidden: true }), [adminPrograms]);
    const labelMap = useMemo(() => buildLabelMap(categories), [categories]);
    // Admin sees every tag; ones no program names are shown as their raw slug.
    const labelFor = useCallback((slug) => labelMap.get(slug) ?? slug, [labelMap]);

    const gradeOptions = useMemo(() => buildGradeOptions(items), [items]);
    const activeGrade = resolveGradeFilter(gradeFilter, gradeOptions, listStatus === 'ready');
    const shownItems = useMemo(() => filterTestimonials(items, { grade: activeGrade }), [items, activeGrade]);
    const hiddenByFilter = (record) => Boolean(activeGrade) && record.gradeLevel !== activeGrade;
    // After a save the filter may no longer be offered (its last record moved), so check the fresh list.
    const filterNote = (record, freshList) =>
        hiddenByFilter(record) && (!freshList || buildGradeOptions(freshList).includes(activeGrade))
            ? ` It is not shown in the list because the grade filter is set to ${activeGrade}.`
            : '';

    return (
        <div className="space-y-8 sm:space-y-10">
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
                    categories={categories}
                    programsState={programsState}
                    onRetryPrograms={loadPrograms}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={() => guardDiscard('Discard unsaved changes?', 'Discard', resetForm)}
                />
                <div className="min-w-0 w-full max-w-2xl xl:max-w-none space-y-3 xl:sticky xl:top-24">
                    <h2 className="text-xl font-black text-primary">Live preview</h2>
                    <TestimonialCard testimonial={preview} labelFor={labelFor} />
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
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
                            <GradeFilter id="admin-grade-filter" value={activeGrade} options={gradeOptions} onChange={setGradeFilter} />
                            <p role="status" className="text-sm font-semibold text-gray-600 pb-2.5">
                                {`Showing ${shownItems.length} of ${items.length}`}
                            </p>
                        </div>
                        {shownItems.length === 0 ? (
                            <div className="bg-white rounded-xl border border-gray-100 shadow-md p-8 text-center space-y-4">
                                <p className="text-gray-700 font-semibold">{`No testimonials match ${activeGrade}.`}</p>
                                <button type="button" onClick={() => setGradeFilter('')} className={secondaryBtn}>Clear filter</button>
                            </div>
                        ) : (
                            <TestimonialTable items={shownItems} labelFor={labelFor} busy={busyId} editingId={editingId}
                                onEdit={handleEdit} onDelete={confirmDelete} onToggleVerified={handleToggleVerified} />
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};

export default TestimonialsManager;
