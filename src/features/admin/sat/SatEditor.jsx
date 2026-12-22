import React from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Field from '../components/Field';
import { describedBy } from '../components/fieldHelpers';
import { inputClass, primaryBtn, secondaryBtn } from '../components/adminStyles';
import { ICONS } from '@/features/programs/lib/registry';
import { moveEntry } from '../programs/programForm';
import { LIMITS, fieldPaths, newAddOn, newHighlight, newOption, newRow } from './satForm';
import { AddButton, EntryControls, Section, TextField } from './SatFields';
import SatPlanFields from './SatPlanFields';

// `onEdit(patchFn, ...errorKeys)` changes the values and clears the errors of the edited fields.
const SatEditor = ({ values, errors, isNew, saving, dirty, onEdit, onSave, onBack, openDialog }) => {
    const known = fieldPaths(values);
    const errorCount = Object.keys(errors).length;
    // Errors with no input of their own are spelled out in the summary.
    const otherErrors = Object.entries(errors).filter(([key]) => !known.has(key));

    const submit = (e) => {
        e.preventDefault();
        if (!saving) onSave();
    };

    const onList = (name, updater, ...paths) => onEdit((v) => ({ [name]: updater(v[name]) }), ...paths);
    const update = (name, key, patch, ...paths) =>
        onList(name, (list) => list.map((entry) => (entry._key === key ? { ...entry, ...patch } : entry)), ...paths);
    const move = (name, index, delta) => onList(name, (list) => moveEntry(list, index, delta));
    const remove = (name, key) => onList(name, (list) => list.filter((entry) => entry._key !== key), name);
    const confirmRemove = (name, key, what, detail) => openDialog({
        title: `Remove ${what}?`,
        message: `${detail} Nothing changes on the website until you save.`,
        confirmLabel: 'Remove',
        cancelLabel: 'Keep it',
        onConfirm: () => remove(name, key),
    });
    const premium = (patch, path) => onEdit((v) => ({ premium: { ...v.premium, ...patch } }), path);

    return (
        <form onSubmit={submit} noValidate className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={onBack} disabled={saving}
                    className="inline-flex items-center gap-2 min-h-11 lg:min-h-0 text-sm font-bold text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 disabled:opacity-50">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all programs
                </button>
                <div className="flex flex-wrap items-center gap-3">
                    {dirty && <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">Unsaved changes</span>}
                    <a href="#sat-preview" className="inline-flex items-center min-h-11 lg:min-h-0 text-sm font-bold text-primary hover:underline">Skip to preview</a>
                </div>
            </div>

            <h2 className="text-2xl font-black text-primary">{isNew ? 'Set up SAT Prep' : 'Edit SAT Prep'}</h2>

            {errorCount > 0 && (
                <div role="alert" className="border border-red-300 bg-red-50 text-red-900 rounded-lg p-4 font-semibold break-words">
                    <p>{`Please fix ${errorCount} ${errorCount === 1 ? 'problem' : 'problems'} below.`}</p>
                    {otherErrors.length > 0 && (
                        <ul className="list-disc ml-5 mt-1 text-sm">
                            {otherErrors.map(([key, message]) => <li key={key}>{message}</li>)}
                        </ul>
                    )}
                </div>
            )}

            <fieldset disabled={saving} className="min-w-0 space-y-6">
                <Section id="sec-sat-heading" title="Heading">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <TextField id="sat-title" label="Title" value={values.title} maxLength={100} error={errors.title}
                            onChange={(v) => onEdit(() => ({ title: v }), 'title')} />
                        <TextField id="sat-subtitle" label="Subtitle (optional)" value={values.subtitle} maxLength={200} error={errors.subtitle}
                            onChange={(v) => onEdit(() => ({ subtitle: v }), 'subtitle')} />
                    </div>
                </Section>

                <Section id="sec-sat-highlights" title="Highlights" intro="Short tiles under the heading.">
                    {values.highlights.map((item, index) => {
                        const path = `highlights.${item._key}`;
                        const id = `sat-h-${item._key}`;
                        const label = item.title.trim() || `highlight ${index + 1}`;
                        return (
                            <div key={item._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <Field id={`${id}-icon`} label="Icon" error={errors[`${path}.icon`]}>
                                        <select id={`${id}-icon`} value={item.icon || ''} className={inputClass}
                                            aria-describedby={describedBy(`${id}-icon`, errors[`${path}.icon`])}
                                            onChange={(e) => update('highlights', item._key, { icon: e.target.value || null }, `${path}.icon`)}>
                                            <option value="">No icon</option>
                                            {Object.entries(ICONS).map(([key, { label: name }]) => <option key={key} value={key}>{name}</option>)}
                                        </select>
                                    </Field>
                                    <TextField id={`${id}-title`} label="Title" value={item.title} maxLength={60} error={errors[`${path}.title`]}
                                        onChange={(v) => update('highlights', item._key, { title: v }, `${path}.title`)} />
                                    <TextField id={`${id}-text`} label="Text" value={item.text} maxLength={200} error={errors[`${path}.text`]}
                                        onChange={(v) => update('highlights', item._key, { text: v }, `${path}.text`)} />
                                </div>
                                <EntryControls label={label} index={index} count={values.highlights.length}
                                    onMove={(delta) => move('highlights', index, delta)} onRemove={() => remove('highlights', item._key)} />
                            </div>
                        );
                    })}
                    <AddButton label="Add a highlight" count={values.highlights.length} max={LIMITS.highlights}
                        onAdd={() => onList('highlights', (list) => [...list, newHighlight()], 'highlights')} />
                </Section>

                <Section id="sec-sat-options" title="Price options" intro="The toggle above the plan table. It is hidden when there is only one option.">
                    {values.options.map((option, index) => {
                        const path = `options.${option._key}`;
                        const id = `sat-o-${option._key}`;
                        const label = option.name.trim() || `option ${index + 1}`;
                        return (
                            <div key={option._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <TextField id={`${id}-name`} label="Name" value={option.name} maxLength={40} error={errors[`${path}.name`]}
                                        onChange={(v) => update('options', option._key, { name: v }, `${path}.name`)} />
                                    <TextField id={`${id}-detail`} label="Detail (optional)" value={option.detail} maxLength={60} error={errors[`${path}.detail`]}
                                        onChange={(v) => update('options', option._key, { detail: v }, `${path}.detail`)} />
                                </div>
                                {option.id && <p className="text-xs text-gray-500 [overflow-wrap:anywhere]">{`Fixed id: ${option.id}`}</p>}
                                <EntryControls label={label} index={index} count={values.options.length} min={1}
                                    onMove={(delta) => move('options', index, delta)}
                                    onRemove={() => confirmRemove('options', option._key, `the option "${label}"`, 'Every plan loses its price and table cells for this option.')} />
                            </div>
                        );
                    })}
                    <AddButton label="Add a price option" count={values.options.length} max={LIMITS.options}
                        onAdd={() => onList('options', (list) => [...list, newOption()], 'options')} />
                </Section>

                <Section id="sec-sat-rows" title="Table rows" intro="The labels down the left side of the comparison table.">
                    {values.rows.map((row, index) => {
                        const path = `rows.${row._key}`;
                        const label = row.label.trim() || `row ${index + 1}`;
                        return (
                            <div key={row._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                                <TextField id={`sat-r-${row._key}`} label={`Row ${index + 1} label`} value={row.label} maxLength={60} error={errors[`${path}.label`]}
                                    onChange={(v) => update('rows', row._key, { label: v }, `${path}.label`)} />
                                {row.id && <p className="text-xs text-gray-500 [overflow-wrap:anywhere]">{`Fixed id: ${row.id}`}</p>}
                                <EntryControls label={label} index={index} count={values.rows.length} min={1}
                                    onMove={(delta) => move('rows', index, delta)}
                                    onRemove={() => confirmRemove('rows', row._key, `the row "${label}"`, 'Its cells are removed from every plan.')} />
                            </div>
                        );
                    })}
                    <AddButton label="Add a row" count={values.rows.length} max={LIMITS.rows}
                        onAdd={() => onList('rows', (list) => [...list, newRow()], 'rows')} />
                </Section>

                <SatPlanFields values={values} errors={errors} onEdit={onEdit} onList={onList} confirmRemove={confirmRemove} />

                <Section id="sec-sat-premium" title="Premium package" intro="The wide bar below the table. Title and price text are needed even while it is hidden.">
                    <label className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
                        <input type="checkbox" checked={values.premium.isVisible} onChange={(e) => premium({ isVisible: e.target.checked }, 'premium.isVisible')} className="h-4 w-4 shrink-0 accent-accent" />
                        Show the premium package
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <TextField id="sat-premium-title" label="Title" value={values.premium.title} maxLength={80} error={errors['premium.title']}
                            onChange={(v) => premium({ title: v }, 'premium.title')} />
                        <TextField id="sat-premium-detail" label="Detail (optional)" value={values.premium.detail} maxLength={80} error={errors['premium.detail']}
                            onChange={(v) => premium({ detail: v }, 'premium.detail')} />
                        <TextField id="sat-premium-price" label="Price text" value={values.premium.priceText} maxLength={40} error={errors['premium.priceText']}
                            onChange={(v) => premium({ priceText: v }, 'premium.priceText')} />
                    </div>
                </Section>

                <Section id="sec-sat-addons" title="Add-ons" intro="Small cards at the bottom.">
                    <TextField id="sat-addons-heading" label="Heading (optional)" value={values.addOnsHeading} maxLength={80} error={errors.addOnsHeading}
                        onChange={(v) => onEdit(() => ({ addOnsHeading: v }), 'addOnsHeading')} />
                    {values.addOns.map((addOn, index) => {
                        const path = `addOns.${addOn._key}`;
                        const id = `sat-a-${addOn._key}`;
                        const label = addOn.title.trim() || `add-on ${index + 1}`;
                        return (
                            <div key={addOn._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <TextField id={`${id}-title`} label="Title" value={addOn.title} maxLength={80} error={errors[`${path}.title`]}
                                        onChange={(v) => update('addOns', addOn._key, { title: v }, `${path}.title`)} />
                                    <TextField id={`${id}-price`} label="Price (optional)" value={addOn.price} maxLength={40} error={errors[`${path}.price`]}
                                        onChange={(v) => update('addOns', addOn._key, { price: v }, `${path}.price`)} />
                                </div>
                                <TextField id={`${id}-desc`} label="Description (optional)" rows={2} value={addOn.description} maxLength={300} error={errors[`${path}.description`]}
                                    onChange={(v) => update('addOns', addOn._key, { description: v }, `${path}.description`)} />
                                <EntryControls label={label} index={index} count={values.addOns.length}
                                    onMove={(delta) => move('addOns', index, delta)} onRemove={() => remove('addOns', addOn._key)} />
                            </div>
                        );
                    })}
                    <AddButton label="Add an add-on" count={values.addOns.length} max={LIMITS.addOns}
                        onAdd={() => onList('addOns', (list) => [...list, newAddOn()], 'addOns')} />
                </Section>
            </fieldset>

            <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={saving} className={primaryBtn}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {saving ? 'Saving…' : isNew ? 'Create SAT Prep' : 'Save changes'}
                </button>
                <button type="button" onClick={onBack} disabled={saving} className={secondaryBtn}>{dirty ? 'Discard and go back' : 'Back'}</button>
            </div>
        </form>
    );
};

export default SatEditor;
