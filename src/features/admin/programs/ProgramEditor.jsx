import React from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react';
import Field from '../components/Field';
import { describedBy } from '../components/fieldHelpers';
import { ICONS, IMAGES, LAYOUTS, TABS, THEMES } from '@/features/programs/lib/registry';
import { inputClass, labelClass, secondaryBtn, primaryBtn, smallBtn } from '../components/adminStyles';
import {
    LIMITS,
    groupLabel,
    groupUsage,
    imageChoice,
    itemUsage,
    moveEntry,
    moveItemToGroup,
    newGroup,
    newItem,
} from './programForm';

const touch = `${smallBtn} min-h-11 min-w-11 lg:min-h-0 lg:min-w-0 justify-center`;

const IconSelect = ({ id, value, onChange, disabled, noneLabel }) => (
    <select id={id} value={value || ''} disabled={disabled} onChange={(e) => onChange(e.target.value || null)} className={inputClass}>
        <option value="">{noneLabel}</option>
        {Object.entries(ICONS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
    </select>
);

const Section = ({ id, title, intro, children }) => (
    <section aria-labelledby={id} className="bg-white rounded-xl shadow-md border border-gray-100 p-3 sm:p-6 space-y-5">
        <div>
            <h3 id={id} className="text-lg font-black text-primary">{title}</h3>
            {intro && <p className="text-sm text-gray-600 mt-1">{intro}</p>}
        </div>
        {children}
    </section>
);

const Check = ({ id, checked, onChange, disabled, label, hint }) => (
    <div>
        <label className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
            <input id={id} type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)}
                aria-describedby={hint ? `${id}-hint` : undefined} className="h-4 w-4 shrink-0 accent-accent" />
            {label}
        </label>
        {hint && <p id={`${id}-hint`} className="text-xs text-gray-500 mt-1 ml-6">{hint}</p>}
    </div>
);

const ProgramEditor = ({
    values, errors, isNew, saving, dirty, usage, programId,
    onChange, onGroups, onSave, onBack, openDialog,
}) => {
    const disabled = saving;
    const errorCount = Object.keys(errors).length;
    const libraryKeys = Object.keys(IMAGES);
    const choice = imageChoice(values.image, libraryKeys);
    const err = (path) => errors[path];

    const submit = (e) => {
        e.preventDefault();
        if (!disabled) onSave();
    };

    const confirmRemoval = (what, count, action) => {
        if (count > 0) {
            openDialog({
                title: `Remove ${what}?`,
                message: `${count} ${count === 1 ? 'testimonial uses' : 'testimonials use'} this. The server will not accept the change until those testimonials are updated, so saving will fail. Remove it from the form anyway?`,
                confirmLabel: 'Remove from form',
                cancelLabel: 'Keep it',
                onConfirm: action,
            });
        } else {
            action();
        }
    };

    const updateGroup = (key, patch) => onGroups((groups) => groups.map((g) => (g._key === key ? { ...g, ...patch } : g)));
    const updateItem = (gKey, iKey, patch, errorPath) =>
        onGroups((groups) => groups.map((g) => (g._key !== gKey ? g : { ...g, items: g.items.map((i) => (i._key === iKey ? { ...i, ...patch } : i)) })), errorPath);

    return (
        <form onSubmit={submit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={onBack} disabled={saving}
                    className="inline-flex items-center gap-2 min-h-11 lg:min-h-0 text-sm font-bold text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 disabled:opacity-50">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all programs
                </button>
                <div className="flex flex-wrap items-center gap-3">
                    {dirty && <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">Unsaved changes</span>}
                    <a href="#program-preview" className="inline-flex items-center min-h-11 lg:min-h-0 text-sm font-bold text-primary hover:underline">Skip to preview</a>
                </div>
            </div>

            <h2 className="text-2xl font-black text-primary break-words">{isNew ? 'New program' : `Edit ${values.title || 'program'}`}</h2>

            {errorCount > 0 && (
                <p role="alert" className="border border-red-300 bg-red-50 text-red-900 rounded-lg p-4 font-semibold">
                    {`Please fix the ${errorCount} highlighted ${errorCount === 1 ? 'field' : 'fields'} below.`}
                </p>
            )}

            <Section id="sec-content" title="Content" intro="The words visitors read on the Programs page.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field id="p-title" label="Program name" error={err('title')} hint="Shown as the big heading, and in the contact form.">
                        <input id="p-title" type="text" value={values.title} maxLength={80} disabled={disabled} aria-invalid={Boolean(err('title'))}
                            aria-describedby={describedBy('p-title', err('title'), true)} onChange={(e) => onChange({ title: e.target.value })} className={inputClass} />
                    </Field>
                    <Field id="p-subtitle" label="Tagline (optional)" error={err('subtitle')} hint="One short line under the name.">
                        <input id="p-subtitle" type="text" value={values.subtitle} maxLength={160} disabled={disabled} aria-invalid={Boolean(err('subtitle'))}
                            aria-describedby={describedBy('p-subtitle', err('subtitle'), true)} onChange={(e) => onChange({ subtitle: e.target.value })} className={inputClass} />
                    </Field>
                </div>
                <Field id="p-description" label="Description" error={err('description')} hint={`${values.description.length}/1000 characters`}>
                    <textarea id="p-description" rows={4} value={values.description} maxLength={1000} disabled={disabled} aria-invalid={Boolean(err('description'))}
                        aria-describedby={describedBy('p-description', err('description'), true)} onChange={(e) => onChange({ description: e.target.value })} className={inputClass} />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field id="p-panel-title" label="Box heading (optional)" error={err('panelTitle')} hint="Heading above the list of subjects.">
                        <input id="p-panel-title" type="text" value={values.panelTitle} maxLength={120} disabled={disabled} aria-invalid={Boolean(err('panelTitle'))}
                            aria-describedby={describedBy('p-panel-title', err('panelTitle'), true)} onChange={(e) => onChange({ panelTitle: e.target.value })} className={inputClass} />
                    </Field>
                    <Field id="p-cta" label="Button text" error={err('ctaLabel')} hint="The button opens the contact form for this program.">
                        <input id="p-cta" type="text" value={values.ctaLabel} maxLength={60} disabled={disabled} aria-invalid={Boolean(err('ctaLabel'))}
                            aria-describedby={describedBy('p-cta', err('ctaLabel'), true)} onChange={(e) => onChange({ ctaLabel: e.target.value })} className={inputClass} />
                    </Field>
                </div>
                <Field id="p-panel-text" label="Box intro (optional)" error={err('panelText')} hint="A sentence or two above the list of subjects.">
                    <textarea id="p-panel-text" rows={2} value={values.panelText} maxLength={500} disabled={disabled} aria-invalid={Boolean(err('panelText'))}
                        aria-describedby={describedBy('p-panel-text', err('panelText'), true)} onChange={(e) => onChange({ panelText: e.target.value })} className={inputClass} />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field id="p-tab" label="Which tab it appears on" error={err('tab')}>
                        <select id="p-tab" value={values.tab} disabled={disabled} aria-invalid={Boolean(err('tab'))}
                            aria-describedby={describedBy('p-tab', err('tab'))} onChange={(e) => onChange({ tab: e.target.value })} className={inputClass}>
                            {Object.entries(TABS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </Field>
                    {isNew ? (
                        <Field id="p-id" label="Link name (optional)" error={err('id')}
                            hint="Used in web addresses, like /programs#your-name. Leave blank to create it from the program name. It cannot be changed later.">
                            <input id="p-id" type="text" value={values.id} maxLength={60} disabled={disabled} aria-invalid={Boolean(err('id'))}
                                aria-describedby={describedBy('p-id', err('id'), true)} onChange={(e) => onChange({ id: e.target.value.toLowerCase() })} className={inputClass} />
                        </Field>
                    ) : (
                        <div>
                            <p className={labelClass}>Link name</p>
                            <p className="px-4 py-3 rounded-lg bg-gray-100 border border-gray-200 text-gray-800 font-mono text-sm break-all" id="p-id-readonly">{values.id}</p>
                            <p className="text-xs text-gray-500 mt-1">{`Fixed. Links to this program look like /programs#${values.id}.`}</p>
                        </div>
                    )}
                </div>
                <div className="space-y-3">
                    <Check id="p-visible" checked={values.isVisible} disabled={disabled} onChange={(v) => onChange({ isVisible: v })}
                        label="Show on the website" hint="Turn off to hide it everywhere without deleting it." />
                    <Check id="p-home" checked={values.showOnHome} disabled={disabled} onChange={(v) => onChange({ showOnHome: v })}
                        label="Show its subjects on the Home page" hint="Each subject appears as a small tag under Core Subjects." />
                </div>
            </Section>

            <Section id="sec-subjects" title="Subjects" intro="Group related subjects together. Leave a group's name blank when you only need one plain list.">
                {values.groups.length === 0 && <p className="text-sm text-gray-600">No groups yet. Add one to start listing subjects.</p>}
                {errors.groups && <p role="alert" className="text-sm font-semibold text-red-700">{errors.groups}</p>}
                <div className="space-y-6">
                    {values.groups.map((group, gi) => {
                        const gp = `groups.${gi}`;
                        const gid = `g-${group._key}`;
                        const otherGroups = values.groups.filter((g) => g._key !== group._key);
                        return (
                            <fieldset key={group._key} className="min-w-0 border-2 border-gray-200 rounded-xl p-2 sm:p-4 space-y-4" disabled={disabled}>
                                <legend className="max-w-full px-2 text-sm font-black text-primary [overflow-wrap:anywhere]">{`Group ${gi + 1}: ${groupLabel(group, gi)}`}</legend>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Field id={`${gid}-name`} label="Group name (optional)" error={err(`${gp}.name`)}>
                                        <input id={`${gid}-name`} type="text" value={group.name} maxLength={60} aria-invalid={Boolean(err(`${gp}.name`))}
                                            aria-describedby={describedBy(`${gid}-name`, err(`${gp}.name`))}
                                            onChange={(e) => updateGroup(group._key, { name: e.target.value })} className={inputClass} />
                                    </Field>
                                    <Field id={`${gid}-icon`} label="Group icon (optional)" error={err(`${gp}.icon`)}>
                                        <IconSelect id={`${gid}-icon`} value={group.icon} noneLabel="No icon" onChange={(icon) => updateGroup(group._key, { icon })} />
                                    </Field>
                                </div>
                                {group.id && <p className="text-xs text-gray-500 [overflow-wrap:anywhere]">{`Link name: ${group.id}`}</p>}

                                <div className="space-y-3">
                                    {group.items.length === 0 && <p className="text-sm text-gray-600">No subjects in this group yet.</p>}
                                    {group.items.map((item, ii) => {
                                        const ip = `${gp}.items.${ii}`;
                                        const iid = `i-${item._key}`;
                                        const used = itemUsage(usage, programId, item);
                                        const label = item.title.trim() || `subject ${ii + 1}`;
                                        return (
                                            <div key={item._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <Field id={`${iid}-title`} label="Subject name" error={err(`${ip}.title`)}>
                                                        <input id={`${iid}-title`} type="text" value={item.title} maxLength={100} aria-invalid={Boolean(err(`${ip}.title`))}
                                                            aria-describedby={describedBy(`${iid}-title`, err(`${ip}.title`))}
                                                            onChange={(e) => updateItem(group._key, item._key, { title: e.target.value }, `${ip}.title`)} className={inputClass} />
                                                    </Field>
                                                    <Field id={`${iid}-short`} label="Home page tag (optional)" error={err(`${ip}.shortLabel`)} hint="A shorter name for the Home page. Blank uses the subject name.">
                                                        <input id={`${iid}-short`} type="text" value={item.shortLabel} maxLength={40} aria-invalid={Boolean(err(`${ip}.shortLabel`))}
                                                            aria-describedby={describedBy(`${iid}-short`, err(`${ip}.shortLabel`), true)}
                                                            onChange={(e) => updateItem(group._key, item._key, { shortLabel: e.target.value }, `${ip}.shortLabel`)} className={inputClass} />
                                                    </Field>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <Field id={`${iid}-desc`} label="Short description (optional)" error={err(`${ip}.description`)}>
                                                        <textarea id={`${iid}-desc`} rows={2} value={item.description} maxLength={300} aria-invalid={Boolean(err(`${ip}.description`))}
                                                            aria-describedby={describedBy(`${iid}-desc`, err(`${ip}.description`))}
                                                            onChange={(e) => updateItem(group._key, item._key, { description: e.target.value }, `${ip}.description`)} className={inputClass} />
                                                    </Field>
                                                    <Field id={`${iid}-icon`} label="Icon (optional)" error={err(`${ip}.icon`)}>
                                                        <IconSelect id={`${iid}-icon`} value={item.icon} noneLabel="Default check mark"
                                                            onChange={(icon) => updateItem(group._key, item._key, { icon }, `${ip}.icon`)} />
                                                    </Field>
                                                </div>
                                                {item.id && <p className="text-xs text-gray-500 [overflow-wrap:anywhere]">{`Link name: ${item.id}${used > 0 ? ` · used by ${used} ${used === 1 ? 'testimonial' : 'testimonials'}` : ''}`}</p>}
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <button type="button" aria-label={`Move ${label} up`} disabled={ii === 0}
                                                        onClick={() => onGroups((groups) => groups.map((g) => (g._key === group._key ? { ...g, items: moveEntry(g.items, ii, -1) } : g)))}
                                                        className={`${touch} border-gray-400 text-gray-700 hover:bg-white`}><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
                                                    <button type="button" aria-label={`Move ${label} down`} disabled={ii === group.items.length - 1}
                                                        onClick={() => onGroups((groups) => groups.map((g) => (g._key === group._key ? { ...g, items: moveEntry(g.items, ii, 1) } : g)))}
                                                        className={`${touch} border-gray-400 text-gray-700 hover:bg-white`}><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
                                                    {otherGroups.length > 0 && (
                                                        <select aria-label={`Move ${label} to another group`} value="" className="min-w-0 max-w-full min-h-11 lg:min-h-0 px-3 py-1.5 rounded-lg border-2 border-gray-300 bg-white text-sm font-bold text-gray-700"
                                                            onChange={(e) => { if (e.target.value) onGroups((groups) => moveItemToGroup(groups, group._key, item._key, e.target.value)); }}>
                                                            <option value="">Move to group…</option>
                                                            {values.groups.map((g, idx) => g._key !== group._key && <option key={g._key} value={g._key}>{groupLabel(g, idx)}</option>)}
                                                        </select>
                                                    )}
                                                    <button type="button" aria-label={`Remove ${label}`}
                                                        onClick={() => confirmRemoval(`"${item.title.trim() || 'this subject'}"`, used,
                                                            () => onGroups((groups) => groups.map((g) => (g._key === group._key ? { ...g, items: g.items.filter((i) => i._key !== item._key) } : g))))}
                                                        className={`${touch} border-red-700 text-red-700 hover:bg-red-50`}>
                                                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <button type="button" disabled={group.items.length >= LIMITS.itemsPerGroup}
                                        onClick={() => onGroups((groups) => groups.map((g) => (g._key === group._key ? { ...g, items: [...g.items, newItem()] } : g)))}
                                        className={`${touch} border-primary text-primary hover:bg-primary hover:text-white`}>
                                        <Plus className="h-4 w-4" aria-hidden="true" /> Add a subject
                                    </button>
                                    {group.items.length >= LIMITS.itemsPerGroup && <span className="text-xs text-gray-600">{`Up to ${LIMITS.itemsPerGroup} subjects per group.`}</span>}
                                    <span className="flex-1" />
                                    <button type="button" aria-label={`Move group ${groupLabel(group, gi)} up`} disabled={gi === 0}
                                        onClick={() => onGroups((groups) => moveEntry(groups, gi, -1))} className={`${touch} border-gray-400 text-gray-700 hover:bg-gray-50`}>
                                        <ArrowUp className="h-4 w-4" aria-hidden="true" /> Group up
                                    </button>
                                    <button type="button" aria-label={`Move group ${groupLabel(group, gi)} down`} disabled={gi === values.groups.length - 1}
                                        onClick={() => onGroups((groups) => moveEntry(groups, gi, 1))} className={`${touch} border-gray-400 text-gray-700 hover:bg-gray-50`}>
                                        <ArrowDown className="h-4 w-4" aria-hidden="true" /> Group down
                                    </button>
                                    <button type="button" aria-label={`Remove group ${groupLabel(group, gi)}`}
                                        onClick={() => confirmRemoval(`the group "${groupLabel(group, gi)}"`, groupUsage(usage, programId, group),
                                            () => onGroups((groups) => groups.filter((g) => g._key !== group._key)))}
                                        className={`${touch} border-red-700 text-red-700 hover:bg-red-50`}>
                                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove group
                                    </button>
                                </div>
                            </fieldset>
                        );
                    })}
                </div>
                <div className="flex items-center gap-3">
                    <button type="button" disabled={disabled || values.groups.length >= LIMITS.groups}
                        onClick={() => onGroups((groups) => [...groups, newGroup()])} className={secondaryBtn}>
                        <Plus className="h-4 w-4" aria-hidden="true" /> Add a group
                    </button>
                    {values.groups.length >= LIMITS.groups && <span className="text-xs text-gray-600">{`Up to ${LIMITS.groups} groups.`}</span>}
                </div>
            </Section>

            <Section id="sec-appearance" title="Appearance" intro="How the program card looks. The preview below updates as you choose.">
                <fieldset disabled={disabled} className="min-w-0 space-y-2">
                    <legend className={labelClass}>Layout</legend>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {Object.entries(LAYOUTS).map(([key, { label, hint }]) => (
                            <label key={key} className={`flex gap-3 items-start border-2 rounded-lg p-3 cursor-pointer ${values.layout === key ? 'border-primary bg-gray-50' : 'border-gray-200'}`}>
                                <input type="radio" name="layout" value={key} checked={values.layout === key} onChange={() => onChange({ layout: key })} className="mt-1 h-4 w-4 shrink-0 accent-accent" />
                                <span><span className="block font-bold text-primary">{label}</span><span className="block text-xs text-gray-600">{hint}</span></span>
                            </label>
                        ))}
                    </div>
                    {err('layout') && <p role="alert" className="text-sm font-semibold text-red-700">{err('layout')}</p>}
                </fieldset>

                <fieldset disabled={disabled} className="min-w-0 space-y-2">
                    <legend className={labelClass}>Color</legend>
                    <div className="flex flex-wrap gap-3">
                        {Object.entries(THEMES).map(([key, theme]) => (
                            <label key={key} className={`flex items-center gap-2 border-2 rounded-full min-h-11 lg:min-h-0 px-3 py-1.5 cursor-pointer text-sm font-bold ${values.theme === key ? 'border-primary bg-gray-50' : 'border-gray-200'}`}>
                                <input type="radio" name="theme" value={key} checked={values.theme === key} onChange={() => onChange({ theme: key })} className="h-4 w-4 shrink-0 accent-accent" />
                                <span className={`h-4 w-4 rounded-full ${theme.swatch}`} aria-hidden="true" />
                                {theme.label}
                            </label>
                        ))}
                    </div>
                    {err('theme') && <p role="alert" className="text-sm font-semibold text-red-700">{err('theme')}</p>}
                </fieldset>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field id="p-icon" label="Program icon" error={err('icon')}>
                        <IconSelect id="p-icon" value={values.icon} noneLabel="Default (open book)" disabled={disabled} onChange={(icon) => onChange({ icon })} />
                    </Field>
                    <Field id="p-image-choice" label="Picture" error={err('image')}>
                        <select id="p-image-choice" value={choice} disabled={disabled}
                            onChange={(e) => {
                                const v = e.target.value;
                                onChange({ image: v === 'none' ? null : v === 'custom' ? 'https://' : v });
                            }} className={inputClass}>
                            <option value="none">No picture</option>
                            {Object.entries(IMAGES).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
                            <option value="custom">Use a picture from the web address…</option>
                        </select>
                    </Field>
                </div>
                {choice === 'custom' && (
                    <Field id="p-image-url" label="Picture web address" error={err('image')} hint="Must start with https://">
                        <input id="p-image-url" type="url" inputMode="url" value={values.image || ''} maxLength={2000} disabled={disabled}
                            aria-invalid={Boolean(err('image'))} aria-describedby={describedBy('p-image-url', err('image'), true)}
                            onChange={(e) => onChange({ image: e.target.value })} className={inputClass} />
                    </Field>
                )}
                <fieldset disabled={disabled || choice === 'none'} className="min-w-0 space-y-2">
                    <legend className={labelClass}>Picture position</legend>
                    <div className="flex gap-4">
                        {['left', 'right'].map((pos) => (
                            <label key={pos} className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
                                <input type="radio" name="imagePosition" value={pos} checked={values.imagePosition === pos} onChange={() => onChange({ imagePosition: pos })} className="h-4 w-4 shrink-0 accent-accent" />
                                {pos === 'left' ? 'Left' : 'Right'}
                            </label>
                        ))}
                    </div>
                </fieldset>
            </Section>

            <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={disabled} className={primaryBtn}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {saving ? 'Saving…' : isNew ? 'Create program' : 'Save changes'}
                </button>
                <button type="button" onClick={onBack} disabled={saving} className={secondaryBtn}>{dirty ? 'Discard and go back' : 'Back'}</button>
            </div>
        </form>
    );
};

export default ProgramEditor;
