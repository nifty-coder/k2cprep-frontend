import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Field from '../components/Field';
import { describedBy } from '../components/fieldHelpers';
import { inputClass, secondaryBtn, smallBtn } from '../components/adminStyles';

export const Section = ({ id, title, intro, error, children }) => (
    <section aria-labelledby={id} className="bg-white rounded-xl shadow-md border border-gray-100 p-3 sm:p-6 space-y-5">
        <div>
            <h3 id={id} className="text-lg font-black text-primary">{title}</h3>
            {intro && <p className="text-sm text-gray-600 mt-1">{intro}</p>}
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        {children}
    </section>
);

// A labelled text input, or a textarea when `rows` is given.
export const TextField = ({ id, label, value, onChange, error, hint, maxLength, rows }) => {
    const Control = rows ? 'textarea' : 'input';
    return (
        <Field id={id} label={label} error={error} hint={hint} className="min-w-0">
            <Control id={id} type={rows ? undefined : 'text'} rows={rows} value={value} maxLength={maxLength}
                aria-invalid={Boolean(error)} aria-describedby={describedBy(id, error, hint)}
                onChange={(e) => onChange(e.target.value)} className={inputClass} />
        </Field>
    );
};

const touch = `${smallBtn} min-h-11 min-w-11 lg:min-h-0 lg:min-w-0`;

// Move up / move down / remove buttons for one list entry.
export const EntryControls = ({ label, index, count, onMove, onRemove, min = 0 }) => (
    <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onMove(-1)}
            className={`${touch} justify-center border-gray-400 text-gray-700 hover:bg-white`}><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
        <button type="button" aria-label={`Move ${label} down`} disabled={index === count - 1} onClick={() => onMove(1)}
            className={`${touch} justify-center border-gray-400 text-gray-700 hover:bg-white`}><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
        <button type="button" aria-label={`Remove ${label}`} disabled={count <= min} onClick={onRemove}
            className={`${touch} border-red-700 text-red-700 hover:bg-red-50`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
        </button>
    </div>
);

export const AddButton = ({ label, count, max, onAdd }) => (
    <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={count >= max} onClick={onAdd} className={secondaryBtn}>
            <Plus className="h-4 w-4" aria-hidden="true" /> {label}
        </button>
        {count >= max && <span className="text-xs text-gray-600">{`Up to ${max}.`}</span>}
    </div>
);
