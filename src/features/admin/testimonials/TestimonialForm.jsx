import React, { useRef, useState } from 'react';
import { Loader2, Star, Upload, X } from 'lucide-react';
import { REVIEWER_ROLES } from '@/features/testimonials/constants/testimonialCategories';
import { GRADE_LEVELS } from '@/constants/gradeLevels';
import { inputClass, labelClass } from '../components/adminStyles';
import ReviewerAvatar from '@/features/testimonials/components/ReviewerAvatar';
import { resizeImage } from './resizeImage';

const Field = ({ id, label, error, hint, children }) => (
    <div>
        <label htmlFor={id} className={labelClass}>{label}</label>
        {children}
        {hint && <p id={`${id}-hint`} className="text-xs text-gray-500 mt-1">{hint}</p>}
        {error && <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-red-700 mt-1">{error}</p>}
    </div>
);

const describedBy = (id, error, hint) => [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;

const TestimonialForm = ({ values, errors, saving, isEditing, dirty, categories, programsState, onRetryPrograms, onChange, onSubmit, onCancel }) => {
    const fileRef = useRef(null);
    const [photoBusy, setPhotoBusy] = useState(false);
    const [photoError, setPhotoError] = useState('');
    const disabled = saving || photoBusy;
    const isData = values.pictureUrl.startsWith('data:');
    const knownTags = new Set(categories.flatMap((g) => [g.slug, ...g.children.map((c) => c.slug)]));
    // Only flag unknown tags once programs have loaded; before that every tag looks unknown.
    const unknownTags = programsState === 'ready' ? values.categories.filter((slug) => !knownTags.has(slug)) : [];

    const toggleCategory = (slug) => {
        const has = values.categories.includes(slug);
        onChange({ categories: has ? values.categories.filter((c) => c !== slug) : [...values.categories, slug] });
    };

    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setPhotoError('');
        setPhotoBusy(true);
        try {
            const dataUrl = await resizeImage(file);
            onChange({ pictureUrl: dataUrl });
        } catch (err) {
            setPhotoError(err.message || 'That image could not be used.');
        } finally {
            setPhotoBusy(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (!disabled) onSubmit();
    };

    return (
        <form onSubmit={submit} noValidate className="min-w-0 bg-white rounded-xl shadow-md border border-gray-100 p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-black text-primary">{isEditing ? 'Edit testimonial' : 'New testimonial'}</h2>
                {dirty && <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">Unsaved changes</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="t-name" label="Reviewer name" error={errors.reviewerName} hint="First name and last initial, e.g. Maya R.">
                    <input id="t-name" type="text" value={values.reviewerName} maxLength={80} disabled={disabled}
                        aria-invalid={Boolean(errors.reviewerName)} aria-describedby={describedBy('t-name', errors.reviewerName, true)}
                        onChange={(e) => onChange({ reviewerName: e.target.value })} className={inputClass} />
                </Field>
                <Field id="t-role" label="Reviewer role" error={errors.reviewerRole}>
                    <select id="t-role" value={values.reviewerRole} disabled={disabled}
                        aria-invalid={Boolean(errors.reviewerRole)} aria-describedby={describedBy('t-role', errors.reviewerRole)}
                        onChange={(e) => onChange({ reviewerRole: e.target.value })} className={inputClass}>
                        {REVIEWER_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                </Field>
                <Field id="t-grade" label="Student's grade level" error={errors.gradeLevel}>
                    <select id="t-grade" value={values.gradeLevel} disabled={disabled} required
                        aria-invalid={Boolean(errors.gradeLevel)} aria-describedby={describedBy('t-grade', errors.gradeLevel)}
                        onChange={(e) => onChange({ gradeLevel: e.target.value })} className={inputClass}>
                        <option value="" disabled>Select a grade</option>
                        {/* A stored value outside the list (for example "Class of 2026") stays selectable so it is never changed silently. */}
                        {values.gradeLevel && !GRADE_LEVELS.includes(values.gradeLevel) && (
                            <option value={values.gradeLevel}>{values.gradeLevel}</option>
                        )}
                        {GRADE_LEVELS.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
                    </select>
                </Field>
                <Field id="t-date" label="Review date" error={errors.reviewDate}>
                    <input id="t-date" type="date" value={values.reviewDate} disabled={disabled}
                        aria-invalid={Boolean(errors.reviewDate)} aria-describedby={describedBy('t-date', errors.reviewDate)}
                        onChange={(e) => onChange({ reviewDate: e.target.value })} className={inputClass} />
                </Field>
            </div>

            <fieldset className="min-w-0 space-y-3" disabled={disabled}>
                <legend className={labelClass}>Photo (optional)</legend>
                <div className="flex flex-col sm:flex-row items-start gap-4">
                    <ReviewerAvatar pictureUrl={values.pictureUrl || null} name={values.reviewerName} size="lg" />
                    <div className="w-full sm:w-auto sm:flex-1 min-w-0 space-y-3">
                        <div>
                            <label htmlFor="t-photo-url" className="block text-xs font-semibold text-gray-600 mb-1">Image URL (https)</label>
                            <input id="t-photo-url" type="url" inputMode="url" placeholder="https://…"
                                value={isData ? '' : values.pictureUrl}
                                onChange={(e) => { setPhotoError(''); onChange({ pictureUrl: e.target.value }); }}
                                aria-invalid={Boolean(errors.pictureUrl)}
                                aria-describedby={errors.pictureUrl ? 't-photo-error' : undefined}
                                className={inputClass} />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <input ref={fileRef} id="t-photo-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="sr-only" tabIndex={-1} />
                            <button type="button" onClick={() => fileRef.current?.click()} disabled={disabled}
                                className="inline-flex items-center gap-2 min-h-11 lg:min-h-0 border-2 border-primary text-primary hover:bg-primary hover:text-white font-bold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                                {photoBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
                                Upload photo
                            </button>
                            {values.pictureUrl && (
                                <button type="button" onClick={() => { setPhotoError(''); onChange({ pictureUrl: '' }); }} disabled={disabled}
                                    className="inline-flex items-center gap-1 min-h-11 lg:min-h-0 text-sm font-bold text-red-700 hover:underline disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 rounded">
                                    <X className="h-4 w-4" aria-hidden="true" />
                                    Remove photo
                                </button>
                            )}
                        </div>
                        {isData && <p className="text-xs text-gray-600">Uploaded photo (cropped to 256×256 JPEG).</p>}
                        <p className="text-xs text-gray-500">JPEG, PNG or WebP. Uploads are center-cropped and shrunk automatically.</p>
                        {photoError && <p role="alert" className="text-sm font-semibold text-red-700">{photoError}</p>}
                        {errors.pictureUrl && <p id="t-photo-error" role="alert" className="text-sm font-semibold text-red-700">{errors.pictureUrl}</p>}
                    </div>
                </div>
            </fieldset>

            <fieldset className="min-w-0" disabled={disabled} aria-describedby={errors.categories ? 't-cat-error' : undefined}>
                <legend className={labelClass}>Programs (choose at least one)</legend>
                {programsState === 'loading' && <p role="status" className="text-sm text-gray-600 mt-2">Loading programs…</p>}
                {programsState === 'error' && (
                    <p role="alert" className="text-sm font-semibold text-red-700 mt-2">
                        Programs could not be loaded.{' '}
                        <button type="button" onClick={onRetryPrograms} className="underline font-bold">Retry</button>
                    </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    {categories.map((group) => (
                        <div key={group.slug} className="border border-gray-200 rounded-lg p-3">
                            <label className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
                                <input type="checkbox" checked={values.categories.includes(group.slug)} onChange={() => toggleCategory(group.slug)} className="h-4 w-4 shrink-0 accent-accent" />
                                <span className="min-w-0 break-words">{group.label}</span>
                                {group.hidden && <span className="text-xs font-bold text-gray-600 bg-gray-100 border border-gray-300 px-2 py-0.5 rounded-full">hidden</span>}
                            </label>
                            {group.children.length > 0 && (
                                <div className="mt-2 ml-6 space-y-1">
                                    {group.children.map((c) => (
                                        <label key={c.slug} className="flex items-center gap-2 min-h-11 lg:min-h-0 text-sm text-gray-700 cursor-pointer">
                                            <input type="checkbox" checked={values.categories.includes(c.slug)} onChange={() => toggleCategory(c.slug)} className="h-4 w-4 shrink-0 accent-accent" />
                                            <span className="min-w-0 break-words">{c.label}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {unknownTags.length > 0 && (
                        <div className="border border-amber-300 bg-amber-50 rounded-lg p-3">
                            <p className="font-bold text-amber-900 text-sm mb-1">No longer listed</p>
                            <p className="text-xs text-amber-900 mb-2">These tags no longer match any program. Uncheck them to remove.</p>
                            {unknownTags.map((slug) => (
                                <label key={slug} className="flex items-center gap-2 min-h-11 lg:min-h-0 text-sm text-gray-800 cursor-pointer break-all">
                                    <input type="checkbox" checked onChange={() => toggleCategory(slug)} className="h-4 w-4 shrink-0 accent-accent" />
                                    {slug}
                                </label>
                            ))}
                        </div>
                    )}
                </div>
                {errors.categories && <p id="t-cat-error" role="alert" className="text-sm font-semibold text-red-700 mt-2">{errors.categories}</p>}
            </fieldset>

            <Field id="t-quote" label="Testimonial" error={errors.quote} hint={`${values.quote.length}/2000 characters`}>
                <textarea id="t-quote" rows={5} value={values.quote} maxLength={2000} disabled={disabled}
                    aria-invalid={Boolean(errors.quote)} aria-describedby={describedBy('t-quote', errors.quote, true)}
                    onChange={(e) => onChange({ quote: e.target.value })} className={inputClass} />
            </Field>

            <fieldset className="min-w-0" disabled={disabled}>
                <legend className={labelClass}>Rating (optional)</legend>
                <div className="flex flex-wrap items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={values.rating === n}
                            onClick={() => onChange({ rating: n })}
                            className="p-2 lg:p-1 rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                            <Star className={`h-7 w-7 ${values.rating !== null && n <= values.rating ? 'fill-accent text-accent' : 'text-gray-300'}`} aria-hidden="true" />
                        </button>
                    ))}
                    <button type="button" onClick={() => onChange({ rating: null })} disabled={values.rating === null}
                        className="ml-2 min-h-11 lg:min-h-0 text-sm font-bold text-primary hover:underline disabled:opacity-40 disabled:no-underline rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                        Clear rating
                    </button>
                </div>
                {errors.rating && <p role="alert" className="text-sm font-semibold text-red-700 mt-1">{errors.rating}</p>}
            </fieldset>

            <div>
                <label className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
                    <input type="checkbox" checked={values.isVerified} disabled={disabled} aria-describedby="t-verified-hint"
                        onChange={(e) => onChange({ isVerified: e.target.checked })} className="h-4 w-4 shrink-0 accent-accent" />
                    Verified enrollment
                </label>
                <p id="t-verified-hint" className="text-xs text-gray-500 mt-1 ml-6">Only leave checked if you've confirmed enrollment.</p>
                {errors.isVerified && <p role="alert" className="text-sm font-semibold text-red-700 mt-1 ml-6">{errors.isVerified}</p>}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
                <button type="submit" disabled={disabled}
                    className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                    {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add testimonial'}
                </button>
                {(isEditing || dirty) && (
                    <button type="button" onClick={onCancel} disabled={saving}
                        className="bg-white border-2 border-gray-300 text-gray-700 hover:border-primary hover:text-primary font-bold px-6 py-3 rounded-lg transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                        {isEditing ? 'Cancel' : 'Clear form'}
                    </button>
                )}
            </div>
        </form>
    );
};

export default TestimonialForm;
